import { usePathname, useSearchParams, useRouter } from "next/navigation";

export const useRedirectToSignIn = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const redirectToSignIn = () => {
    const currentPath = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : "");
    router.push(`/sign-in?from=${encodeURIComponent(currentPath)}`);
  };
  return redirectToSignIn;
};
