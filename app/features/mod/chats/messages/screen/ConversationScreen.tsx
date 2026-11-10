import ChatInput from "@/components/chats/content/ChatInput";
import HeaderChatConversation from "@/components/chats/header/HeaderChatConversation";
import OptionsModal from "@/components/OptionsModal";
import { useChatSocket } from "@/context/sockets/ChatSocketProvider";
import { useAssignedStatus } from "@/features/Driver/detailsDriver/hooks/useAssignedStatus";
import { useChatMessages } from "@/features/passenger/chats/content/conversation/hook/useMessages";
import { Message } from "@/features/passenger/chats/content/conversation/interfaces/Message.interface";
import { colors } from "@/theme/colors";
import { FontAwesome } from "@expo/vector-icons";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Linking,
  Platform,
  StatusBar,
  Text,
  View,
} from "react-native";
import { styles } from "../styles/styles";

const ConversationScreen: React.FC = () => {
  const flatListRef = useRef<FlatList>(null);
  const isConversationFocused = useRef(false);
  const [inputText, setInputText] = useState("");
  const [showCallOptions, setShowCallOptions] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const {
    id,
    to,
    avatar,
    fullname,
    phone,
    canWrite: initialCanWrite,
    closedMessage: initialClosedMessage,
  } = useLocalSearchParams();
  const chatId = String(id || "");
  const { statusData } = useAssignedStatus(String(to || ""));
  const { chatSocket, sendMessage } = useChatSocket();
  const [canWrite, setCanWrite] = useState(initialCanWrite !== "false");
  const [closedMessage, setClosedMessage] = useState(
    initialClosedMessage ? String(initialClosedMessage) : "",
  );
  const {
    data: apiMessages,
    isLoading,
    isError,
  } = useChatMessages(chatId, page, 20, "driver");

  useEffect(() => {
    if (!apiMessages) return;

    const normalized: Message[] = apiMessages.map((message: any) => ({
      id: message.id,
      text: message.content,
      type: "text",
      sender: message.isMine ? "USER" : "DRIVER",
      timestamp: new Date(message.createdAt),
    }));

    setMessages((current) => {
      const byId = new Map(current.map((message) => [message.id, message]));
      normalized.forEach((message) => byId.set(message.id, message));
      return Array.from(byId.values()).sort(
        (a, b) => a.timestamp.getTime() - b.timestamp.getTime(),
      );
    });
    setHasMore(normalized.length === 20);
    setLoadingMore(false);

    if (page === 1) {
      const timeout = setTimeout(
        () => flatListRef.current?.scrollToEnd({ animated: false }),
        100,
      );
      return () => clearTimeout(timeout);
    }
  }, [apiMessages, page]);

  useEffect(() => {
    if (!chatSocket || !chatId) return;

    const appendMessage = (payload: any, isMine: boolean) => {
      if (payload.chatId !== chatId) return;
      setMessages((current) => {
        if (current.some((message) => message.id === payload.id))
          return current;
        return [
          ...current,
          {
            id: payload.id,
            text: payload.content,
            type: "text",
            sender: isMine ? "USER" : "DRIVER",
            timestamp: new Date(payload.at),
          },
        ];
      });
      setTimeout(
        () => flatListRef.current?.scrollToEnd({ animated: true }),
        100,
      );
    };

    const onReceive = (payload: any) => {
      appendMessage(payload, false);
      if (payload.chatId === chatId && isConversationFocused.current) {
        chatSocket.emit("chat:read", { chatId });
      }
    };
    const onSent = (payload: any) => appendMessage(payload, true);
    const onChatState = (state: any) => {
      if (state.chatId !== chatId) return;
      setCanWrite(state.canWrite !== false);
      setClosedMessage(state.closedMessage || "");
    };
    const onChatError = (error: any) => {
      if (
        error?.message !==
        "Este chat ha finalizado debido a que el viaje concluyó"
      )
        return;
      setCanWrite(false);
      setClosedMessage(error.message);
    };
    chatSocket.on("chat:receive_message", onReceive);
    chatSocket.on("chat:message_sent", onSent);
    chatSocket.on("chat:state", onChatState);
    chatSocket.on("chat:error", onChatError);
    return () => {
      chatSocket.off("chat:receive_message", onReceive);
      chatSocket.off("chat:message_sent", onSent);
      chatSocket.off("chat:state", onChatState);
      chatSocket.off("chat:error", onChatError);
    };
  }, [chatId, chatSocket]);

  useFocusEffect(
    useCallback(() => {
      if (!chatSocket || !chatId) return;
      isConversationFocused.current = true;
      const joinAndRead = () => {
        chatSocket.emit("chat:join_room", { chatId });
        chatSocket.emit("chat:read", { chatId });
      };
      joinAndRead();
      chatSocket.on("connect", joinAndRead);
      return () => {
        isConversationFocused.current = false;
        chatSocket.off("connect", joinAndRead);
      };
    }, [chatId, chatSocket]),
  );

  const handleSendMessage = () => {
    const content = inputText.trim();
    if (!content || !chatId || !chatSocket?.connected) return;
    sendMessage(chatId, content);
    setInputText("");
  };

  const loadMoreMessages = () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    setPage((current) => current + 1);
  };

  const formatTime = (date: Date) => {
    try {
      return new Intl.DateTimeFormat(undefined, {
        hour: "numeric",
        minute: "numeric",
      }).format(date);
    } catch {
      return format(date, "HH:mm", { locale: es });
    }
  };

  const statusText =
    statusData?.status === "online"
      ? "En línea"
      : statusData?.timeAt
        ? `Última conexión a las ${formatTime(new Date(statusData.timeAt))}`
        : "Desconectado";

  return (
    <>
      <StatusBar backgroundColor="white" barStyle="dark-content" />
      <HeaderChatConversation
        avatarUri={String(avatar || "")}
        contactName={String(fullname || "Chat")}
        isonline={statusText}
        onCallPress={() => setShowCallOptions(true)}
        onBackPress={() => router.back()}
      />

      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {isLoading && messages.length === 0 ? (
          <View
            style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
          >
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : isError && messages.length === 0 ? (
          <View style={{ padding: 20 }}>
            <Text>No se pudo sincronizar el historial.</Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={({ item }) => {
              const isMine = item.sender === "USER";
              return (
                <View
                  style={[
                    styles.messageContainer,
                    isMine
                      ? styles.userMessageContainer
                      : styles.otherMessageContainer,
                  ]}
                >
                  <View
                    style={[
                      styles.messageBubble,
                      isMine ? styles.userBubble : styles.otherBubble,
                    ]}
                  >
                    <Text
                      style={
                        isMine
                          ? styles.userMessageText
                          : styles.otherMessageText
                      }
                    >
                      {item.text}
                    </Text>
                    <Text style={styles.timestamp}>
                      {formatTime(item.timestamp)}
                    </Text>
                  </View>
                </View>
              );
            }}
            keyExtractor={(item) => item.id}
            style={styles.messagesList}
            onScroll={({ nativeEvent }) => {
              if (nativeEvent.contentOffset.y < 200) loadMoreMessages();
            }}
            scrollEventThrottle={32}
            maintainVisibleContentPosition={{ minIndexForVisible: 1 }}
            ListHeaderComponent={
              loadingMore ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : null
            }
          />
        )}

        {canWrite ? (
          <ChatInput
            inputText={inputText}
            setInputText={setInputText}
            onSend={handleSendMessage}
            onAudioPress={() => undefined}
          />
        ) : (
          <View
            style={{
              padding: 16,
              borderTopWidth: 1,
              borderTopColor: colors.border,
            }}
          >
            <Text style={{ textAlign: "center", color: colors.muted }}>
              {closedMessage ||
                "Este chat ha finalizado debido a que el viaje concluyó"}
            </Text>
          </View>
        )}
      </KeyboardAvoidingView>

      <OptionsModal
        visible={showCallOptions}
        onClose={() => setShowCallOptions(false)}
        title="Opciones de llamada"
        options={[
          {
            label: "Llamar por voz",
            icon: <FontAwesome name="phone" size={24} color={colors.primary} />,
            onPress: () => {
              const value = String(phone || "");
              if (value) void Linking.openURL(`tel:${value}`);
            },
          },
        ]}
      />
    </>
  );
};

export default ConversationScreen;
