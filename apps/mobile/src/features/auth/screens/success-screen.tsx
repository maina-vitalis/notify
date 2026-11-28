import React from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { Badge } from "@/components/ui/badge";
import {
  Bell,
  Check,
  FileCheck,
  Mail,
  ShieldCheck,
} from "@/components/icons";

interface SuccessScreenProps {
  email?: string;
  title?: string;
  description?: string;
  onProceedToLogin?: () => void;
}

export function SuccessScreen({
  email,
  title = "Account Verified!",
  description = "Your institutional email has been verified. You are now ready to sign in and access TVET MEMO.",
  onProceedToLogin,
}: SuccessScreenProps) {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        contentContainerClassName="flex-grow justify-center px-4 sm:px-6 py-8"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="w-full max-w-md mx-auto">
          {/* Success Icon Hero */}
          <View className="items-center mb-6">
            <View className="size-20 rounded-full bg-emerald-500/10 border-2 border-emerald-500/20 items-center justify-center mb-4 shadow-sm">
              <ShieldCheck size={40} className="text-emerald-500" />
            </View>
            <Text className="text-foreground text-3xl font-bold tracking-tight text-center">
              {title}
            </Text>
            <Text className="text-muted-foreground text-sm text-center mt-2 px-4 leading-relaxed">
              {description}
            </Text>
          </View>

          {/* Primary Surface Card */}
          <Card className="border border-border/80 shadow-sm bg-card p-2 sm:p-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">TVET MEMO Ready</CardTitle>
              <CardDescription>
                Your student/trainee profile has been successfully activated
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Verified Email Banner */}
              {email ? (
                <View className="p-3.5 rounded-xl bg-muted/40 border border-border/60 flex-row items-center justify-between gap-3">
                  <View className="flex-row items-center gap-2.5 flex-1 min-w-0">
                    <Mail size={16} className="text-muted-foreground shrink-0" />
                    <Text
                      numberOfLines={1}
                      className="text-foreground text-xs font-medium flex-1 truncate"
                    >
                      {email}
                    </Text>
                  </View>
                  <Badge variant="outline" className="gap-1 border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5">
                    <View className="size-1.5 rounded-full bg-emerald-500" />
                    <Text className="text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold">
                      Verified
                    </Text>
                  </Badge>
                </View>
              ) : null}

              {/* Feature Highlights */}
              <View className="gap-3 pt-1">
                <View className="flex-row items-start gap-3">
                  <View className="size-7 rounded-lg bg-primary/10 items-center justify-center shrink-0 mt-0.5">
                    <Bell size={14} className="text-primary" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-foreground text-sm font-semibold">
                      Official Bulletins & Notices
                    </Text>
                    <Text className="text-muted-foreground text-xs leading-relaxed">
                      Instant notifications for circulars, memos, and campus announcements.
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-start gap-3">
                  <View className="size-7 rounded-lg bg-primary/10 items-center justify-center shrink-0 mt-0.5">
                    <FileCheck size={14} className="text-primary" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-foreground text-sm font-semibold">
                      Offline Storage & Fast Sync
                    </Text>
                    <Text className="text-muted-foreground text-xs leading-relaxed">
                      Read important memos anytime, even without an active internet connection.
                    </Text>
                  </View>
                </View>
              </View>

              {/* Proceed to Login Pill Button */}
              <Button
                size="pill"
                variant="default"
                onPress={onProceedToLogin}
                className="w-full mt-4"
              >
                <Text className="text-primary-foreground font-semibold text-base">
                  Proceed to Login
                </Text>
              </Button>
            </CardContent>
          </Card>

          {/* Quiet Footer */}
          <View className="mt-8 items-center gap-1">
            <Text className="text-muted-foreground text-xs text-center">
              Having trouble accessing your portal?
            </Text>
            <Text className="text-muted-foreground text-xs text-center font-medium">
              Contact your institution&apos;s administrator
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
