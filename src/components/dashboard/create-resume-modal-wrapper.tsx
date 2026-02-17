"use client";

import { useRouter } from "next/navigation";
import { CreateResumeModal } from "./create-resume-modal";

interface CreateResumeModalWrapperProps {
  isOpen: boolean;
}

export function CreateResumeModalWrapper({ isOpen }: CreateResumeModalWrapperProps) {
  const router = useRouter();

  const handleClose = () => {
    router.push("/dashboard");
  };

  return <CreateResumeModal isOpen={isOpen} onClose={handleClose} />;
}
