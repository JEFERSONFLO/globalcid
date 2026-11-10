import { BrandCompactHeader } from "@/components/ui/BrandHeader";

import ChatSearch from "@/components/chats/ChatSearch";

import ChatsList from "@/components/chats/ChatsList";

import { useChatSocket } from "@/context/sockets/ChatSocketProvider";

import { colors } from "@/theme/colors";

import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { StatusBar, StyleSheet, View } from "react-native";

import { ChatInterface } from "../interfaces/Chats.interface";
import { useChats } from "../hooks/useChats";

const ChatsScreen: React.FC = () => {
  const { alias } = useLocalSearchParams();

  const [pendingSearch, setPendingSearch] = useState(
    alias ? String(alias) : "",
  );

  const [appliedSearch, setAppliedSearch] = useState(
    alias ? String(alias) : "",
  );

  const [filteredChats, setFilteredChats] = useState<ChatInterface[]>([]);

  const { chats: liveChats, chatSocket } = useChatSocket();
  const { chats: restChats, loadMore, refetch } = useChats(appliedSearch);
  // Al volver a la bandeja, solicitar los chats aceptados mientras el socket
  // ya estaba conectado. El Gateway incorpora automáticamente sus salas.
  useFocusEffect(
    useCallback(() => {
      chatSocket?.emit("chat:get_conversations");
    }, [chatSocket]),
  );

  /* ============================

     NORMALIZAR + SEARCH

  ============================ */

  useEffect(() => {
    const merged = Array.from(
      new Map(
        [...restChats, ...liveChats].map((chat) => [chat.id, chat]),
      ).values(),
    ).sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

    setFilteredChats(
      appliedSearch
        ? merged.filter((chat) =>
            chat.name?.toLowerCase().includes(appliedSearch.toLowerCase()),
          )
        : merged,
    );
  }, [restChats, liveChats, appliedSearch]);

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

  const handlePressChat = (item: ChatInterface) => {
    router.push({
      pathname: "/passenger/conversation/Conversation",

      params: {
        id: item.id,

        to: item.driverId ?? item.userId ?? "",

        avatar: item.avatar,

        fullname: item.name,

        phone: item.phone,

        online: item.online,
        canWrite: String(item.canWrite !== false),
        closedMessage: item.closedMessage ?? "",
      },
    });
  };

  return (
    <>
      <StatusBar backgroundColor="#7129B8" barStyle="light-content" />

      <View style={styles.container}>
        <BrandCompactHeader
          title="Mensajes con conductores"
          showBackButton={false}
        />

        <ChatSearch
          value={pendingSearch}
          onChangeText={setPendingSearch}
          onClear={() => setPendingSearch("")}
        />

        <ChatsList
          data={filteredChats}
          onEndReached={loadMore}
          onRefresh={() => void refetch()}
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
