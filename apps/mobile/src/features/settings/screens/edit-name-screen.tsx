import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/text";
import { useProfile, useUpdateProfile } from "../hooks/use-settings";
import { editNameSchema } from "../schemas/profile.schema";

interface EditNameScreenProps {
  onDone: () => void;
}

/** Change your display name; the email is shown but can't be changed. */
export function EditNameScreen({ onDone }: EditNameScreenProps) {
  const { data: profile } = useProfile();
  const { mutate: save, isPending } = useUpdateProfile();
  const [name, setName] = useState(profile?.user.name ?? "");
  const [error, setError] = useState<string | null>(null);

  const unchanged = name.trim() === profile?.user.name;

  const handleSave = () => {
    setError(null);
    const result = editNameSchema.safeParse({ name });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Enter a valid name");
      return;
    }
    save(result.data, {
      onSuccess: onDone,
      onError: (e) => setError(e.message),
    });
  };

  return (
    <SafeAreaView className="bg-background flex-1" edges={["bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView keyboardShouldPersistTaps="handled" className="px-5 pt-6">
          <View className="max-w-md w-full mx-auto gap-5">
            <View className="gap-2">
              <Label className="text-foreground font-semibold text-sm">
                Full name
              </Label>
              <Input
                value={name}
                onChangeText={(v) => {
                  setName(v);
                  if (error) setError(null);
                }}
                autoFocus
                autoCapitalize="words"
                autoComplete="name"
                returnKeyType="done"
                onSubmitEditing={handleSave}
                className={error ? "border-destructive" : ""}
              />
              {error ? (
                <Text className="text-destructive text-xs font-medium ml-1">
                  {error}
                </Text>
              ) : (
                <Text className="text-muted-foreground text-xs ml-1">
                  This is how your name appears on memos you send.
                </Text>
              )}
            </View>

            <View className="gap-2">
              <Label className="text-foreground font-semibold text-sm">
                Email
              </Label>
              <Input
                value={profile?.user.email ?? ""}
                editable={false}
                className="opacity-60"
              />
              <Text className="text-muted-foreground text-xs ml-1">
                Your email links you to your institution, so it can&apos;t be
                changed here.
              </Text>
            </View>

            <Button onPress={handleSave} disabled={isPending || unchanged}>
              <Text>{isPending ? "Saving..." : "Save"}</Text>
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
