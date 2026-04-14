"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { POINTS_TO_REFILL } from "@/constants";
import { useHeartsModal } from "@/store/use-hearts-modal";

type Props = {
  points: number;
  canUseFreeHeartsRefill: boolean;
};

export const HeartsModal = ({
  points,
  canUseFreeHeartsRefill,
}: Props) => {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const { isOpen, close } = useHeartsModal();
  const canRefillHearts = canUseFreeHeartsRefill || points >= POINTS_TO_REFILL;

  useEffect(() => setIsClient(true), []);

  const onClick = () => {
    close();
    router.push(canRefillHearts ? "/shop" : "/learn");
  };

  if (!isClient) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={close}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center w-full justify-center mb-5">
            <Image
              src="/mascot_bad.svg"
              alt="Mascot"
              height={80}
              width={80}
            />
          </div>
          <DialogTitle className="text-center font-bold text-2xl">
            You ran out of hearts!
          </DialogTitle>
          <DialogDescription className="text-center text-base">
            {canUseFreeHeartsRefill
              ? "Go to the shop and refill your hearts for free."
              : canRefillHearts
              ? "Go to the shop to refill your hearts."
              : `You need ${POINTS_TO_REFILL} XP to refill hearts. Go back to learn and earn more XP first.`}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mb-4">
          <div className="flex flex-col gap-y-4 w-full">
            <Button 
              variant="primary" 
              className="w-full" 
              size="lg" 
              onClick={onClick}
            >
              {canRefillHearts ? "Get hearts" : "Earn more XP"}
            </Button>
            <Button
              variant="primaryOutline" 
              className="w-full" 
              size="lg" 
              onClick={close}
            >
              No thanks
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
