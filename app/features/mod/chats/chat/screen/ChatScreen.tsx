import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  StatusBar,
  StyleSheet,
  View,
} from "react-native";

import HeaderChat from "@/components/HeaderChat";
import ChatSearch from "@/components/chats/ChatSearch";
import ChatsList from "@/components/chats/ChatsList";
import { useChatSocket } from "@/context/sockets/ChatSocketProvider";
import { ChatInterface } from "@/features/passenger/chats/chat/interfaces/Chats.interface";
import { colors } from "@/theme/colors";
import { router, useLocalSearchParams } from "expo-router";
import { useChats } from "../hooks/useChats";

const ChatsDriverScreen = () => {
  const { name } = useLocalSearchParams();

  const [search, setSearch] = useState<string>(name ? String(name) : "");

  const [error, setError] = useState<string | null>(null);
  const { getDriverChats, driverChats: liveChats } = useChatSocket();
  const { chats: restChats, loading, loadMore, refetch } = useChats(search);
  const chats = Array.from(
    new Map(
      [...restChats, ...liveChats].map((chat) => [chat.id, chat]),
    ).values(),
  ).sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
  // búsqueda con debounce
  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearch(search.trim());
    }, 500);
    return () => clearTimeout(timeout);
  }, [search]);

  // solicitar chats al cambiar búsqueda
  useEffect(() => {
    try {
      getDriverChats(search);
    } catch (err) {
      setError("Error al obtener los chats");
    }
  }, [search, getDriverChats]);

  const handleRefresh = () => {
    getDriverChats(search);
    void refetch();
  };

  const handlePressChat = (item: ChatInterface) => {
    try {
      router.push({
        pathname: "/mod/chat/messages/Messages",
        params: {
          id: item.id,
          to: item.passengerId,
          avatar: item.avatar,
          fullname: item.name,
          phone: item.phone,
          canWrite: String(item.canWrite !== false),
          closedMessage: item.closedMessage ?? "",
        },
      });
    } catch (error) {
      console.error("Error al abrir chat:", error);
    }
  };

  const handleClearSearch = () => setSearch("");

  return (
    <>
      <StatusBar
        backgroundColor={colors.white}
        barStyle="dark-content"
        translucent={false}
      />
      <KeyboardAvoidingView style={styles.container}>
        <View style={styles.container}>
          <HeaderChat
            title="Mensajes con clienteaas"
            showBackButton={false}
            white={true}
          />
          <ChatSearch
            value={search}
            onChangeText={setSearch}
            onClear={handleClearSearch} // <- agregado
          />
          {!loading && !error && (
            <ChatsList
              data={chats}
              onRefresh={handleRefresh}
              onEndReached={loadMore}
              onPressItem={handlePressChat}
              userType="driver"
            />
          )}
        </View>
      </KeyboardAvoidingView>
    </>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
});

export default ChatsDriverScreen;
