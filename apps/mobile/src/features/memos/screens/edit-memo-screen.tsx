import { useMobileAuthStore } from "@/lib/zustand-store/auth-store";
import { useMemoDetail, useUpdateMemo } from "../hooks/use-memos";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { Text } from "@/components/ui/text";
import { Button } from "@/components/ui/button";
import { router } from "expo-router";
import { ApiMemo, MemoPriority, UpdateMemoInput } from "../types";
import { useState } from "react";
import { ArrowLeft, ShieldAlert } from "@/components/icons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const PRIORITY_OPTIONS: { value: MemoPriority; label: string }[] = [
  { value: "low", label: "For Your Information" },
  { value: "standard", label: "Routine" },
  { value: "urgent", label: "Urgent" },
];

export function EditMemoScreen({ id }: { id: string }) {
  const { data: memo, isPending, isError, error } = useMemoDetail(id);
  const userId = useMobileAuthStore((s) => s.user?.id);

  if (isPending) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="small" />
      </SafeAreaView>
    );
  }

  if (isError || !memo) {
    return (
      <Blocked
        message={error instanceof Error ? error.message : "Memo not found."}
      />
    );
  }

  if (memo.authorId !== userId) {
    return <Blocked message="Only the author of a memo can edit it." />;
  }

  if (memo.status === "archived") {
    return <Blocked message="Archived memos can't be edited." />;
  }

  return <EditMemoForm memo={memo} />;
}

function EditMemoForm({ memo }: { memo: ApiMemo }) {
  const [title, setTitle] = useState(memo.title);
  const [content, setContent] = useState(memo.content);
  const [priority, setPriority] = useState<MemoPriority>(memo.priority);
  const [formError, setFormError] = useState<string | null>(null);

  const updateMemo = useUpdateMemo();

  //only send fields that actually changed
  const changes: UpdateMemoInput = {};
  if (title.trim() !== memo.title) changes.title = title.trim();
  if (content.trim() !== memo.content) changes.content = content.trim();
  if (priority !== memo.priority) changes.priority = priority;
  const hasChanges = Object.keys(changes).length > 0;

  const handleSave = () => {
    if (!title.trim() || !content.trim()) {
      setFormError("Title and content can't be empty.");
      return;
    }
    setFormError(null);

    updateMemo.mutate(
      { id: memo.id, input: changes },
      { onSuccess: () => router.back() },
    );
  };

  const errorMessage =
    formError ??
    (updateMemo.error instanceof Error ? updateMemo.error.message : null);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
          className="px-5 pt-3"
          showsVerticalScrollIndicator={false}
        >
          <View className="max-w-md w-full mx-auto gap-4">
            {/* Header */}
            <View className="flex-row items-center gap-3 mb-2">
              <Pressable
                onPress={() => router.back()}
                className="p-2 -ml-2 rounded-full active:bg-secondary"
                hitSlop={8}
                role="button"
                accessibilityLabel="Go back"
              >
                <ArrowLeft size={20} className="text-foreground" />
              </Pressable>
              <View>
                <Text className="text-xl font-bold text-foreground">
                  Edit Memo
                </Text>
                <Text className="text-xs text-muted-foreground">
                  Recipients stay the same. No new notification is sent.
                </Text>
              </View>
            </View>

            {errorMessage ? (
              <View className="p-3 rounded-xl bg-destructive/10 border border-destructive/20">
                <Text className="text-destructive text-xs">{errorMessage}</Text>
              </View>
            ) : null}

            {/* Content */}
            <Card className="border border-border/80 bg-card p-4 gap-4">
              <CardHeader className="p-0">
                <CardTitle className="text-sm font-semibold">
                  Memo Content
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 gap-3">
                <TextInput
                  placeholder="Directive Title"
                  value={title}
                  onChangeText={setTitle}
                  placeholderTextColor="#888"
                  className="h-11 px-3 rounded-lg border border-border bg-secondary/50 text-foreground text-sm font-medium"
                />
                <TextInput
                  placeholder="Detailed instructions or memo contents..."
                  value={content}
                  onChangeText={setContent}
                  placeholderTextColor="#888"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  className="min-h-[110px] p-3 rounded-lg border border-border bg-secondary/50 text-foreground text-sm"
                />
              </CardContent>
            </Card>

            {/* Priority */}
            <View className="gap-2">
              <Text className="text-sm font-bold text-foreground">
                Priority
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {PRIORITY_OPTIONS.map((option) => {
                  const isSelected = priority === option.value;
                  return (
                    <Pressable
                      key={option.value}
                      onPress={() => setPriority(option.value)}
                      className={cn(
                        "px-3 py-2 rounded-xl border",
                        isSelected
                          ? "bg-primary border-primary"
                          : "bg-card border-border/80",
                      )}
                      role="radio"
                      accessibilityState={{ checked: isSelected }}
                    >
                      <Text
                        className={cn(
                          "text-xs font-semibold",
                          isSelected
                            ? "text-primary-foreground"
                            : "text-foreground",
                        )}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Button
              size="pill"
              onPress={handleSave}
              disabled={!hasChanges || updateMemo.isPending}
              className="w-full mt-4"
            >
              <Text className="text-primary-foreground font-semibold">
                {updateMemo.isPending ? "Saving..." : "Save Changes"}
              </Text>
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Blocked({ message }: { message: string }) {
  return (
    <SafeAreaView className="flex-1 bg-background justify-center items-center p-6">
      <ShieldAlert size={48} className="text-destructive mb-3" />
      <Text className="text-foreground text-lg font-bold text-center">
        Can&rsquo;t edit this memo
      </Text>
      <Text className="text-muted-foreground text-sm text-center mt-1">
        {message}
      </Text>
      <Button variant="outline" className="mt-4" onPress={() => router.back()}>
        <Text>Go Back</Text>
      </Button>
    </SafeAreaView>
  );
}
