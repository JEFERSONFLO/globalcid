import { ChatInterface } from "@/features/passenger/chats/chat/interfaces/Chats.interface";
import React from "react";
import { FlatList, RefreshControl, StyleSheet } from "react-native";
import ChatItem from "./ChatItem";

interface ChatsListProps {
  data: ChatInterface[];
  onPressItem?: (item: ChatInterface) => void;
  onRefresh?: () => void;
  refreshing?: boolean;
  userType?: "driver" | "passenger";
  onEndReached?: () => void;
}

const ChatsList: React.FC<ChatsListProps> = ({
  data,
  onPressItem,
  onRefresh,
  refreshing = false,
  onEndReached,
}) => {
  return (
    <FlatList
      data={data}
      renderItem={({ item }) => (
        <ChatItem {...item} onPress={() => onPressItem?.(item)} />
      )}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContainer}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.4}
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        ) : undefined
      }
    />
  );
};

const styles = StyleSheet.create({
  listContainer: { paddingHorizontal: 16 },
});

export default ChatsList;
