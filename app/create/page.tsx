import { CreateLinkForm } from "@/components/links/create-link-form";

export default function CreatePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-16 sm:px-10 sm:py-24">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
        Create a Link
      </h1>
      <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
        Paste a Long URL and get a Short URL you can share. Create your first
        Link without signing in.
      </p>
      <div className="mt-12">
        <CreateLinkForm />
      </div>
    </main>
  );
}
