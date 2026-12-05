// apps/mobile/src/features/memos/screens/create-memo-screen.tsx
import React, { useState } from "react";
import {
  View,
  ScrollView,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/ui/text";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Check, ShieldAlert, ArrowLeft } from "@/components/icons";
import { useMemoPermissions } from "../hooks/use-memo-permissions";
import { mobileApiClient } from "@/lib/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import {
  useCreateDraft,
  useUpdateDraft,
  usePublishDraft,
} from "../hooks/use-memos";
import type { ApiMemo, MemoPriority } from "../types";
import { cn } from "@/lib/utils";
import { PRIORITY_OPTIONS } from "../constants";

interface CreateMemoScreenProps {
  /** When set, the form edits this draft instead of starting a new memo. */
  draft?: ApiMemo;
}

export function CreateMemoScreen({ draft }: CreateMemoScreenProps) {
  const {
    currentRole,
    canCreateMemo,
    availableTargetRoles,
    canTargetAnyDepartment,
    availableDepartments,
  } = useMemoPermissions();

  const queryClient = useQueryClient();
  const createDraft = useCreateDraft();
  const updateDraft = useUpdateDraft();
  const publishDraft = usePublishDraft();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [priority, setPriority] = useState<MemoPriority>(
    draft?.priority ?? "standard",
  );
  const [selectedRoles, setSelectedRoles] = useState<string[]>(
    draft?.targetRoles ?? [],
  );
  const [selectedDepartmentIds, setSelectedDepartmentIds] = useState<string[]>(
    draft?.targetDepartmentIds ?? [],
  );
  const [pending, setPending] = useState<"publish" | "draft" | null>(null);
  const loading = pending !== null;
  const [error, setError] = useState<string | null>(null);

  // Security guard for direct URL/route access
  if (!canCreateMemo) {
    return (
      <SafeAreaView className="flex-1 bg-background justify-center items-center p-6">
        <ShieldAlert size={48} className="text-destructive mb-3" />
        <Text className="text-foreground text-lg font-bold text-center">
          Access Restricted
        </Text>
        <Text className="text-muted-foreground text-sm text-center mt-1">
          Only Department Heads, Deans, and Principals can create memos.
        </Text>
        <Button
          variant="outline"
          className="mt-4"
          onPress={() => router.back()}
        >
          <Text>Go Back</Text>
        </Button>
      </SafeAreaView>
    );
  }

  const toggleRole = (roleValue: string) => {
    setSelectedRoles((prev) =>
      prev.includes(roleValue)
        ? prev.filter((r) => r !== roleValue)
        : [...prev, roleValue],
    );
  };

  const toggleDepartment = (departmentId: string) => {
    setSelectedDepartmentIds((prev) =>
      prev.includes(departmentId)
        ? prev.filter((id) => id !== departmentId)
        : [...prev, departmentId],
    );
  };

  const formValues = () => ({
    title: title.trim(),
    content: content.trim(),
    priority,
    targetRoles: selectedRoles,
    targetDepartmentIds: selectedDepartmentIds,
  });

  const handleSaveDraft = async () => {
    if (!title.trim()) {
      setError("Give your draft a title before saving.");
      return;
    }

    setError(null);
    setPending("draft");

    try {
      if (draft) {
        await updateDraft.mutateAsync({ id: draft.id, input: formValues() });
      } else {
        await createDraft.mutateAsync(formValues());
      }
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save draft.");
    } finally {
      setPending(null);
    }
  };

  const handlePublish = async () => {
    if (!title.trim() || !content.trim()) {
      setError("Please provide both a title and message content.");
      return;
    }
    if (selectedRoles.length === 0) {
      setError("Please select at least one recipient role.");
      return;
    }

    setError(null);
    setPending("publish");

    try {
      if (draft) {
        // save the latest edits, then send the draft itself
        await updateDraft.mutateAsync({ id: draft.id, input: formValues() });
        await publishDraft.mutateAsync(draft.id);
      } else {
        await mobileApiClient.post("/memos", formValues());
        // make the new memo visible immediately when we land back on the inbox
        queryClient.invalidateQueries({ queryKey: ["memos"] });
      }
      router.dismissTo("/(tabs)/memo");
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to dispatch memo.",
      );
    } finally {
      setPending(null);
    }
  };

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
                  {draft ? "Edit Draft" : "New Directive"}
                </Text>
                <Text className="text-xs text-muted-foreground capitalize">
                  Originating Rank: {currentRole.replace("_", " ")}
                </Text>
              </View>
            </View>

            {error && (
              <View className="p-3 rounded-xl bg-destructive/10 border border-destructive/20">
                <Text className="text-destructive text-xs">{error}</Text>
              </View>
            )}

            {/* Card Form */}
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

            {/* Target Roles (Filtered downwards-only) */}
            <View className="mt-2 gap-2">
              <Text className="text-sm font-bold text-foreground">
                Target Recipients (Downwards Only)
              </Text>
              <Text className="text-xs text-muted-foreground">
                As a {currentRole.replace("_", " ")}, you can only dispatch
                directives to:
              </Text>

              <View className="flex-row flex-wrap gap-2 mt-1">
                {availableTargetRoles.map((role) => {
                  const isSelected = selectedRoles.includes(role.value);
                  return (
                    <Pressable
                      key={role.value}
                      onPress={() => toggleRole(role.value)}
                      className={`flex-row items-center gap-1.5 px-3 py-2 rounded-xl border ${
                        isSelected
                          ? "bg-primary border-primary"
                          : "bg-card border-border/80"
                      }`}
                    >
                      <View
                        className={`w-4 h-4 rounded border items-center justify-center ${
                          isSelected
                            ? "bg-primary-foreground border-primary-foreground"
                            : "border-muted-foreground"
                        }`}
                      >
                        {isSelected && (
                          <Check size={11} className="text-primary" />
                        )}
                      </View>
                      <Text
                        className={`text-xs font-semibold ${
                          isSelected
                            ? "text-primary-foreground"
                            : "text-foreground"
                        }`}
                      >
                        {role.label}
                      </Text>
                    </Pressable>
                  );
                })}
                {availableTargetRoles.length === 0 && (
                  <Text className="text-xs text-muted-foreground italic">
                    No lower roles available to target.
                  </Text>
                )}
              </View>
            </View>

            {/* Target Departments (optional narrowing) */}
            {availableDepartments.length > 0 && (
              <View className="mt-2 gap-2">
                <Text className="text-sm font-bold text-foreground">
                  Departments (Optional)
                </Text>
                <Text className="text-xs text-muted-foreground">
                  {canTargetAnyDepartment
                    ? "Leave empty to reach the selected roles across the whole institution."
                    : "Leave empty to reach the selected roles in all of your departments."}
                </Text>

                <View className="flex-row flex-wrap gap-2 mt-1">
                  {availableDepartments.map((department) => {
                    const isSelected = selectedDepartmentIds.includes(
                      department.id,
                    );
                    return (
                      <Pressable
                        key={department.id}
                        onPress={() => toggleDepartment(department.id)}
                        className={`flex-row items-center gap-1.5 px-3 py-2 rounded-xl border ${
                          isSelected
                            ? "bg-primary border-primary"
                            : "bg-card border-border/80"
                        }`}
                      >
                        <View
                          className={`w-4 h-4 rounded border items-center justify-center ${
                            isSelected
                              ? "bg-primary-foreground border-primary-foreground"
                              : "border-muted-foreground"
                          }`}
                        >
                          {isSelected && (
                            <Check size={11} className="text-primary" />
                          )}
                        </View>
                        <Text
                          className={`text-xs font-semibold ${
                            isSelected
                              ? "text-primary-foreground"
                              : "text-foreground"
                          }`}
                        >
                          {department.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}

            {!canTargetAnyDepartment && availableDepartments.length === 0 && (
              <Text className="text-xs text-muted-foreground italic">
                Memos you send go only to your own departments.
              </Text>
            )}

            {/* Submit Button */}
            <Button
              size="pill"
              onPress={handlePublish}
              disabled={loading}
              className="w-full mt-4"
            >
              <Text className="text-primary-foreground font-semibold">
                {pending === "publish" ? "Dispatching..." : "Dispatch Memo"}
              </Text>
            </Button>

            <Button
              variant="outline"
              size="pill"
              onPress={handleSaveDraft}
              disabled={loading}
              className="w-full"
            >
              <Text className="font-semibold">
                {pending === "draft"
                  ? "Saving..."
                  : draft
                    ? "Save Changes"
                    : "Save as Draft"}
              </Text>
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
