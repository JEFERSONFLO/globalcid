import { BrandCompactHeader } from "@/components/ui/BrandHeader";
import ChatSearch from "@/components/chats/ChatSearch";
import ChatsList from "@/components/chats/ChatsList";
import { useChatSocket } from "@/context/sockets/ChatSocketProvider";
import { colors } from "@/theme/colors";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { StatusBar, StyleSheet, View } from "react-native";
import { ChatInterface } from "../interfaces/Chats.interface";

const ChatsScreen: React.FC = () => {
  const { alias } = useLocalSearchParams();

  const [pendingSearch, setPendingSearch] = useState(
    alias ? String(alias) : ""
  );
  const [appliedSearch, setAppliedSearch] = useState(
    alias ? String(alias) : ""
  );

  const [filteredChats, setFilteredChats] = useState<ChatInterface[]>([]);

  const { chats, markAsRead } = useChatSocket();

  /* ============================
     NORMALIZAR + SEARCH
  ============================ */

  useEffect(() => {
    if (!chats) return;

    // ✅ Ya vienen normalizados del Provider, no hace falta mapear online
    if (!appliedSearch) {
      setFilteredChats(chats);
      return;
    }

    const filtered = chats.filter((chat) =>
      chat.name?.toLowerCase().includes(appliedSearch)
    );

    setFilteredChats(filtered);
  }, [chats, appliedSearch]);
  /* ============================
     DEBOUNCE
  ============================ */

  useEffect(() => {
    const t = setTimeout(() => {
      setAppliedSearch(pendingSearch.trim().toLowerCase());
    }, 400);

    return () => clearTimeout(t);
  }, [pendingSearch]);

  /* ============================
     ACTION
  ============================ */

  const handlePressChat = async (item: ChatInterface) => {
    try {
      markAsRead(item.id);
    } catch { }

    router.push({
      pathname: "/passenger/conversation/Conversation",
      params: {
        id: item.id,
        to: item.driverId ?? item.userId ?? "",
        avatar: item.avatar,
        fullname: item.name,
        phone: item.phone,
        online: item.online,
      },
    });
  };

  return (
    <>
      <StatusBar backgroundColor="#7129B8" barStyle="light-content" />

      <View style={styles.container}>
        <BrandCompactHeader title="Mensajes con conductores" showBackButton={false} />

        <ChatSearch
          value={pendingSearch}
          onChangeText={setPendingSearch}
          onClear={() => setPendingSearch("")}
        />

        <ChatsList
          data={filteredChats}
          onPressItem={handlePressChat}
          userType="passenger"
        />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
});

export default ChatsScreen;