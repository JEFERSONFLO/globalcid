import ChatInput from "@/components/chats/content/ChatInput";
import HeaderChatConversation from "@/components/chats/header/HeaderChatConversation";
import OptionsModal from "@/components/OptionsModal";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Linking,
  StatusBar,
  Text,
  View,
} from "react-native";

import { useSocket } from "@/context/WebSocketContext";

import { Message } from "@/features/passenger/chats/content/conversation/interfaces/Message.interface";

import { colors } from "@/theme/colors";
import { FontAwesome } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useMessages } from "../hook/useMessages";
import { styles } from "../styles/styles";
import { useAssignedStatus } from "@/features/Driver/detailsDriver/hooks/useAssignedStatus";

const ConversationScreen: React.FC = () => {
  const flatListRef = useRef<FlatList>(null);
  const [inputText, setInputText] = useState("");
  const [showCallOptions, setShowCallOptions] = useState(false);
  const { id, to, avatar, fullname, phone } = useLocalSearchParams(); // id de la URL
  const avataruri = String(avatar);
  const fullnames = String(fullname);
  const phones = String(phone);

  const driverId = String(to);
  const { statusData } = useAssignedStatus(driverId);
  const { lastMessage, sendMessage } = useSocket(); // Hook para obtener último mensaje

  const { messages: apiMessages, loading, error } = useMessages(id as string);

  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    if (apiMessages) {
      const allMessages: Message[] = [
        ...(apiMessages.sentMessages || []).map((m): Message => ({
          id: m.id,
          text: m.content,
          type: "text",
          sender: "USER",
          timestamp: new Date(m.createdAt),
        })),
        ...(apiMessages.receivedMessages || []).map((m): Message => ({
          id: m.id,
          text: m.content,
          type: "text",
          sender: "DRIVER",
          timestamp: new Date(m.createdAt),
        })),
      ].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

      setMessages(allMessages);
    }
  }, [apiMessages]);

  useEffect(() => {
    if (lastMessage) {
      const newMessage: Message = {
        id: Date.now().toString(),
        text: lastMessage.message,
        type: "text",
        sender: "DRIVER",
        timestamp: new Date(lastMessage.at),
      };
      setMessages((prev) => [...prev, newMessage]);
    }
  }, [lastMessage]);
  const handleSendMessage = () => {
    if (inputText.trim() && sendMessage) {
      const newMessage: Message = {
        id: Date.now().toString(),
        text: inputText,
        type: "text",
        sender: "USER",
        timestamp: new Date(),
      };

      // Actualizar mensajes locales
      setMessages([...messages, newMessage]);

      // Convertir parámetros a string
      const idchat = String(id);
      const toUser = String(to);

      // Enviar por socket
      sendMessage(idchat, toUser, inputText);

      // Limpiar input y desplazar lista
      setInputText("");
      flatListRef.current?.scrollToEnd({ animated: true });
    }
  };

  const formatTime = (date: Date) => {
    try {
      return new Intl.DateTimeFormat(undefined, {
        hour: "numeric",
        minute: "numeric",
        hour12: undefined,
      }).format(date);
    } catch (e) {
      // fallback por si Intl no funciona
      return format(date, "HH:mm", { locale: es });
    }
  };

  const statusText =
    statusData?.status === "online"
      ? "En línea"
      : statusData?.timeAt
        ? `Última conexión a las ${formatTime(new Date(statusData.timeAt))}`
        : "Desconocido";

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
          <Text style={styles.timestamp}>{formatTime(item.timestamp)}</Text>
        </View>
      </View>
    );
  };

  return (
    <>
      <StatusBar
        backgroundColor="white"
        barStyle="dark-content"
        translucent={false}
      />
      <HeaderChatConversation
        avatarUri={avataruri}
        contactName={fullnames}
        isonline={statusText}
        onCallPress={() => setShowCallOptions(true)}
        onBackPress={() => router.back()}
      />

      <KeyboardAvoidingView
        style={styles.chatContainer}
        keyboardVerticalOffset={90}
      >
        {loading ? (
          <View
            style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
          >
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={{ marginTop: 10, color: colors.primary }}>
              Cargando conversación...
            </Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item.id}
            style={styles.messagesList}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
            onLayout={() => flatListRef.current?.scrollToEnd()}
          />
        )}

        <ChatInput
          inputText={inputText}
          setInputText={setInputText}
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
            icon: <FontAwesome name="phone" size={24} color={colors.primary} />,
            onPress: () => {
              if (phones) {
                Linking.openURL(`tel:${phones}`);
              } else {
                console.log("Número de teléfono no disponible");
              }
            },
          },
        ]}
      />
    </>
  );
};

export default ConversationScreen;
