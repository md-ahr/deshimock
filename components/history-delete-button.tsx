"use client";

import { TrashIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { notifyAction } from "@/components/notify-action";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { copy } from "@/src/config/copy";
import { historyDeleteDialog } from "@/src/ui/history-delete";

export function HistoryDeleteButton(props: {
  id: string;
  label: string;
  redirectTo?: string;
}) {
  const router = useRouter();
  const dialog = historyDeleteDialog();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function onConfirm() {
    if (pending) {
      return;
    }

    setPending(true);
    try {
      const response = await fetch(`/api/history/${props.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        notifyAction("error", copy.historyDeleteFailed);
        setPending(false);
        return;
      }

      setOpen(false);
      notifyAction("success", copy.historyDeleted);
      if (props.redirectTo) {
        router.push(props.redirectTo);
      }
      window.setTimeout(() => {
        router.refresh();
      }, 50);
    } catch {
      notifyAction("error", copy.historyDeleteFailed);
      setPending(false);
    }
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (pending) {
          return;
        }
        setOpen(next);
      }}
    >
      <AlertDialogTrigger
        render={
          <Button
            type="button"
            variant="destructive"
            size="icon-sm"
            disabled={pending}
            aria-busy={pending}
            aria-label={pending ? copy.historyDeleting : props.label}
          >
            <TrashIcon />
          </Button>
        }
      />
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogTitle>{dialog.title}</AlertDialogTitle>
          <AlertDialogDescription>{dialog.description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>
            {dialog.cancel}
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={pending}
            aria-busy={pending}
            onClick={(event) => {
              event.preventDefault();
              void onConfirm();
            }}
          >
            {pending ? copy.historyDeleting : dialog.confirm}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
