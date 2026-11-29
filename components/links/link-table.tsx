import Link from "next/link";
import type { LinkJson } from "@/src/domain/link-json";

const HEADING_CLASS =
  "py-3 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground";

/** The four API fields of each Link, with the Short code in monospace. */
export function LinkTable({ links }: { links: LinkJson[] }) {
  return (
    <table className="w-full table-fixed border-collapse text-left text-sm">
      <caption className="sr-only">Your Links</caption>
      <thead>
        <tr className="border-b border-border">
          <th scope="col" className={`w-[30%] pr-3 ${HEADING_CLASS}`}>
            Short URL
          </th>
          <th scope="col" className={`w-[14%] pr-3 ${HEADING_CLASS}`}>
            Short code
          </th>
          <th scope="col" className={`w-[44%] pr-3 ${HEADING_CLASS}`}>
            Long URL
          </th>
          <th scope="col" className={`w-[12%] text-right ${HEADING_CLASS}`}>
            Clicks
          </th>
        </tr>
      </thead>
      <tbody>
        {links.map((link) => (
          <tr key={link.shortCode} className="border-b border-border align-top">
            <td className="break-all py-4 pr-3">
              <Link
                href={`/dashboard/${link.shortCode}`}
                className="inline-flex min-h-11 items-center underline decoration-1 underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {link.shortUrl}
              </Link>
            </td>
            <td className="break-all py-4 pr-3 font-mono">{link.shortCode}</td>
            <td className="break-all py-4 pr-3">{link.longUrl}</td>
            <td className="py-4 text-right font-mono">{link.clickCount}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
