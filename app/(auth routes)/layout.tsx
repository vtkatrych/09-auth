"use client";

import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";

type Props = {
  children: React.ReactNode;
};

const AuthLayout = ({ children }: Props) => {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  useEffect(() => {
    startTransition(() => {
      router.refresh();
    });
  }, [router]);

  return <>{isPending ? <div>Loading...</div> : children}</>;
};

export default AuthLayout;
