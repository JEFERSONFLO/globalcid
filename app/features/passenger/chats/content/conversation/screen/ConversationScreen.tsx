import ChatInput from "@/components/chats/content/ChatInput";
import HeaderChatConversation from "@/components/chats/header/HeaderChatConversation";
import OptionsModal from "@/components/OptionsModal";
import { useChatSocket } from "@/context/sockets/ChatSocketProvider";
import { colors } from "@/theme/colors";
import { FontAwesome } from "@expo/vector-icons";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Linking,
  StatusBar,
  Text,
  View
} from "react-native";
import { useChatMessages } from "../hook/useMessages";
import { Message } from "../interfaces/Message.interface";
import { styles } from "../styles/styles";

const ConversationScreen: React.FC = () => {
  const flatListRef = useRef<FlatList>(null);
  const [inputText, setInputText] = useState("");
  const [showCallOptions, setShowCallOptions] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  const isFirstLoad = useRef(true);

  const { id, avatar, fullname, phone, online } = useLocalSearchParams<any>();
  const { chatSocket, sendMessage, chats, typingUsers, markAsRead } = useChatSocket();

  const [isOnline, setIsOnline] = useState<boolean>(online === "online");
  const [lastSeen, setLastSeen] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);
  const loadMoreTimeoutRef = useRef<number | null>(null);
  const [newMessageCount, setNewMessageCount] = useState(0);
  const typingUserId = Object.values(typingUsers)[0];
  const isTyping = !!typingUserId;
  // ===============================
  // ONLINE STATUS (NO TOCADO)
  // ===============================
  useEffect(() => {
    if (!chatSocket) return;

    const onStatusChange = ({ accountId, online: newOnline }: any) => {
      const currentChat = chats.find((c) => c.id === id);
      if (!currentChat) return;

      setIsOnline(newOnline);
      if (!newOnline) {
        setLastSeen(new Date().toISOString());
      }
    };

    chatSocket.on("userStatusChange", onStatusChange);
    return () => {
      chatSocket.off("userStatusChange", onStatusChange);
    };
  }, [chatSocket, chats, id]);

  useEffect(() => {
    const currentChat = chats.find((c) => c.id === id);
    if (!currentChat) return;
    setIsOnline(currentChat.online === "online");
  }, [chats, id]);

  const formatTime = (date: Date) => {
    try {
      return new Intl.DateTimeFormat(undefined, {
        hour: "numeric",
        minute: "numeric",
        hour12: true,
      }).format(date);
    } catch {
      return format(date, "HH:mm", { locale: es });
    }
  };

  const statusText = isOnline
    ? "En línea"
    : lastSeen
      ? `Última conexión a las ${formatTime(new Date(lastSeen))}`
      : "Desconectado";

  // ===============================
  // HISTORIAL
  // ===============================
  const { data: apiMessages, isLoading } = useChatMessages(id, page, 30);

  useEffect(() => {
    if (!apiMessages) return;

    const normalized: Message[] = apiMessages.map((m: any) => ({
      id: m.id,
      text: m.content,
      type: "text",
      sender: m.isMine ? "USER" : "DRIVER",
      timestamp: new Date(m.createdAt),
    }));

    setMessages((prev) => {
      const ids = new Set(prev.map((m) => m.id));
      const filtered = normalized.filter((m) => !ids.has(m.id));
      return [...filtered, ...prev];
    });

    if (normalized.length < 30) setHasMore(false);
    setLoadingMore(false);

    // Solo hacer scroll al final en la primera carga (page === 1)
    if (page === 1 && isFirstLoad.current) {
      const timeout = setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: false });
        isFirstLoad.current = false;
      }, 100);
      return () => clearTimeout(timeout);
    }
  }, [apiMessages, page]);

  const loadMoreMessages = () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    setPage((prev) => prev + 1);
  };

  const handleScroll = (event: any) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    setScrollOffset(offsetY);

    // Cargar más mensajes cuando el usuario está cerca del inicio (scroll hacia arriba)
    // Usamos un umbral más alto (200) para cargar más temprano y más suavemente
    if (offsetY < 200 && !isScrolling && !loadingMore && hasMore) {
      // Cancelar cualquier timeout anterior
      if (loadMoreTimeoutRef.current) {
        clearTimeout(loadMoreTimeoutRef.current);
      }

      // Agregar un pequeño delay para evitar cargas innecesarias mientras el usuario sigue scrolleando
      loadMoreTimeoutRef.current = setTimeout(() => {
        loadMoreMessages();
      }, 10);
    }
  };

  const handleScrollBeginDrag = () => {
    setIsScrolling(true);
  };

  const handleScrollEndDrag = () => {
    setIsScrolling(false);
  };

  const handleMomentumScrollBegin = () => {
    setIsScrolling(true);
  };

  const handleMomentumScrollEnd = () => {
    setIsScrolling(false);
  };

  // ===============================
  // SOCKET MESSAGES (NO TOCADO)
  // ===============================
  useEffect(() => {
    if (!chatSocket) return;

    const onReceive = (msg: any) => {
      if (msg.chatId !== id) return;

      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [
          ...prev,
          {
            id: msg.id,
            text: msg.content,
            type: "text",
            sender: "DRIVER",
            timestamp: new Date(msg.at),
          },
        ];
      });

      // Incrementar contador de nuevos mensajes para hacer scroll al final
      setNewMessageCount((prev) => prev + 1);
    };

    const onSent = (msg: any) => {
      if (msg.chatId !== id) return;

      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [
          ...prev,
          {
            id: msg.id,
            text: msg.content,
            type: "text",
            sender: "USER",
            timestamp: new Date(msg.at),
          },
        ];
      });

      // Incrementar contador de nuevos mensajes para hacer scroll al final
      setNewMessageCount((prev) => prev + 1);
    };

    chatSocket.on("chat:receive_message", onReceive);
    chatSocket.on("chat:message_sent", onSent);

    return () => {
      chatSocket.off("chat:receive_message", onReceive);
      chatSocket.off("chat:message_sent", onSent);
    };
  }, [chatSocket, id]);

  // ===============================
  // 🔥 SCROLL AL FINAL SOLO PARA NUEVOS MENSAJES
  // ===============================
  useEffect(() => {
    if (newMessageCount === 0) return;

    const timeout = setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);

    return () => clearTimeout(timeout);
  }, [newMessageCount]);

  // ===============================
  // SEND MESSAGE (NO TOCADO)
  // ===============================
  const handleSendMessage = () => {
    if (!inputText.trim() || !id) return;
    sendMessage(id, inputText.trim());
    setInputText("");
  };
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleTyping = (text: string) => {
    setInputText(text);

    if (!chatSocket || !id) return;

    chatSocket.emit("chat:typing", { chatId: id });

    if (typingTimeout.current) {
      clearTimeout(typingTimeout.current);
    }

    typingTimeout.current = setTimeout(() => {
      chatSocket.emit("chat:stop_typing", { chatId: id });
    }, 1200);
  };
  try {
    markAsRead(id);
  } catch { }
  // ===============================
  // RENDER MESSAGE (NO TOCADO)
  // ===============================
  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.sender === "USER";

    return (
      <View
        style={[
          styles.messageContainer,
          isUser ? styles.userMessageContainer : styles.otherMessageContainer,
        ]}
      >
        <View
          style={[
            styles.messageBubble,
            isUser ? styles.userBubble : styles.otherBubble,
          ]}
        >
          <Text
            style={isUser ? styles.userMessageText : styles.otherMessageText}
          >
            {item.text}
          </Text>
          <Text style={styles.timestamp}>
            {formatTime(item.timestamp)}
          </Text>
        </View>
      </View>
    );
  };

  // ===============================
  // UI (SOLO QUITÉ inverted)
  // ===============================
  return (
    <>
      <StatusBar backgroundColor="white" barStyle="dark-content" />

      <HeaderChatConversation
        avatarUri={String(avatar)}
        contactName={String(fullname)}
        isonline={statusText}
        onCallPress={() => setShowCallOptions(true)}
        onBackPress={() => router.back()}
      />

      <KeyboardAvoidingView style={styles.chatContainer}>
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          style={styles.messagesList}
          onScroll={handleScroll}
          onScrollBeginDrag={handleScrollBeginDrag}
          onScrollEndDrag={handleScrollEndDrag}
          scrollEventThrottle={0}
          maintainVisibleContentPosition={{
            minIndexForVisible: 10,
            autoscrollToTopThreshold: 0,
          }}
          ListHeaderComponent={
            loadingMore ? (
              <View style={{ paddingVertical: 8, alignItems: "center" }}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            ) : null
          }
        />
        {isTyping && (
          <View style={{ paddingHorizontal: 16, paddingBottom: 4 }}>
            <Text style={{ color: colors.primary, fontSize: 12 }}>
              Escribiendo...
            </Text>
          </View>
        )}
        <ChatInput
          inputText={inputText}
          setInputText={handleTyping}
          onSend={handleSendMessage}
          onAudioPress={() => console.log("Audio presionado")}
        />
      </KeyboardAvoidingView>

      <OptionsModal
        visible={showCallOptions}
        onClose={() => setShowCallOptions(false)}
        title="Opciones de llamada"
        options={[
          {
            label: "Llamar por voz",
            icon: (
              <FontAwesome name="phone" size={24} color={colors.primary} />
            ),
            onPress: () => {
              const phones = String(phone);
              if (phones) Linking.openURL(`tel:${phones}`);
            },
          },
        ]}
      />
    </>
  );
};

export default ConversationScreen;
