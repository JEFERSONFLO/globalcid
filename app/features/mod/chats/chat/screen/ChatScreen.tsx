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
import { useSocket } from "@/context/WebSocketContext";
import { ChatInterface } from "@/features/passenger/chats/chat/interfaces/Chats.interface";
import { colors } from "@/theme/colors";
import { router, useLocalSearchParams } from "expo-router";
import { MarkMessageService } from "../service/markmessage.service";

const ChatsDriverScreen = () => {
  const { name } = useLocalSearchParams();

  const [search, setSearch] = useState<string>(name ? String(name) : "");

  const [chats, setChats] = useState<ChatInterface[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { getDriverChats, chatSocket } = useSocket();
  // manejar respuesta del socket
  useEffect(() => {
    if (!chatSocket) return;

    const handleUserChats = (data: ChatInterface[]) => {
      console.log("📦 Chats recibidos en pantalla:", data);
      setChats(data);
      setLoading(false);
    };

    chatSocket.on("userChats", handleUserChats);
    return () => {
      chatSocket.off("userChats", handleUserChats);
    };
  }, [chatSocket]);

  // búsqueda con debounce
  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearch(search.trim());
    }, 500);
    return () => clearTimeout(timeout);
  }, [search]);

  // solicitar chats al cambiar búsqueda
  useEffect(() => {
    if (!getDriverChats) return;
    setLoading(true);
    try {
      getDriverChats(search);
    } catch (err) {
      setError("Error al obtener los chats");
      setLoading(false);
    }
  }, [search, getDriverChats]);

  const refetch = () => {
    if (getDriverChats) getDriverChats(search);
  };

  const handlePressChat = async (item: ChatInterface) => {
    try {
      await MarkMessageService({ conversationId: item.id });
      router.push({
        pathname: "/mod/chat/messages/Messages",
        params: {
          id: item.id,
          to: item.passengerId,
          avatar: item.avatar,
          fullname: item.name,
          phone: item.phone,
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
              onRefresh={refetch}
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
