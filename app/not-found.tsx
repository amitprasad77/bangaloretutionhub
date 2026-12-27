import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="container-custom flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="text-sm font-bold uppercase tracking-wider text-primary-600">404</p>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        This page does not exist yet, or the link is wrong.
      </p>
      <ButtonLink href="/" className="mt-6">
        Go to homepage
      </ButtonLink>
    </div>
  );
}
