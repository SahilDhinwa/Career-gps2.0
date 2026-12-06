import { BookOpen, Download } from "lucide-react";
import { bamsPdfUrl, getPrivateAsset } from "../../lib/content/private-assets";

export default function PdfActions({ slug }: { slug: string }) {
  const asset = getPrivateAsset(slug);
  if (!asset || asset.rightsStatus !== "verified") {
    return <p className="text-sm font-medium text-foreground/70">PDF pending distribution review</p>;
  }

  const url = bamsPdfUrl(asset);
  return (
    <>
      <a href={url} target="_blank" rel="noopener" aria-label={`Read ${asset.title}`} className="inline-flex min-h-11 items-center gap-2 rounded border border-surfaceBorder px-3 text-sm font-semibold text-primaryText hover:border-primaryText">
        <BookOpen size={16} aria-hidden="true" /> Read
      </a>
      <a href={url} download aria-label={`Download ${asset.title}`} className="inline-flex min-h-11 items-center gap-2 rounded border border-surfaceBorder px-3 text-sm font-semibold text-primaryText hover:border-primaryText">
        <Download size={16} aria-hidden="true" /> Download
      </a>
    </>
  );
}
