import { Pressable, View } from "react-native";
import { Text } from "@/components/ui/text";
import { Badge } from "@/components/ui/badge";
import { FileCheck, PenLine, ShieldCheck } from "@/components/icons";
import type { DigitalSignatureInfo } from "../types";

interface DigitalSignatureCardProps {
  signature: DigitalSignatureInfo;
  onManageSignature?: () => void;
}

export function DigitalSignatureCard({
  signature,
  onManageSignature,
}: DigitalSignatureCardProps) {
  return (
    <View className="rounded-3xl bg-foreground p-4 sm:p-5 shadow-md shadow-black/15 text-background gap-3.5">
      {/* Top row */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2.5">
          <View className="h-9 w-9 rounded-xl bg-emerald-500/20 items-center justify-center border border-emerald-500/30">
            <PenLine size={18} className="text-emerald-400" />
          </View>
          <View>
            <Text className="text-sm font-bold text-background tracking-tight">
              E-Signature Certificate
            </Text>
            <Text className="text-[11px] font-medium text-background/70">
              Institutional cryptographic identity
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-1 bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 rounded-full">
          <ShieldCheck size={12} className="text-emerald-400" />
          <Text className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider">
            Verified
          </Text>
        </View>
      </View>

      {/* Certificate details box */}
      <View className="rounded-2xl bg-background/10 border border-white/10 p-3 gap-2">
        <View className="flex-row items-center justify-between">
          <Text className="text-[10px] uppercase font-bold tracking-wider text-background/60">
            Certificate ID
          </Text>
          <Text className="text-xs font-mono font-bold text-background">
            {signature.certificateId}
          </Text>
        </View>

        <View className="flex-row items-center justify-between">
          <Text className="text-[10px] uppercase font-bold tracking-wider text-background/60">
            Security Algorithm
          </Text>
          <Text className="text-xs font-medium text-background/80">
            {signature.algorithm}
          </Text>
        </View>

        <View className="flex-row items-center justify-between pt-1 border-t border-white/10">
          <Text className="text-[10px] uppercase font-bold tracking-wider text-background/60">
            Valid Until
          </Text>
          <Text className="text-xs font-semibold text-emerald-300">
            {signature.expiresDate}
          </Text>
        </View>
      </View>

      {/* Action */}
      <Pressable
        onPress={onManageSignature}
        className="rounded-xl bg-background py-2.5 items-center justify-center active:bg-background/90"
        role="button"
        accessibilityLabel="Manage cryptographic signature"
      >
        <Text className="text-xs font-bold text-foreground">
          Manage Digital Signature
        </Text>
      </Pressable>
    </View>
  );
}

