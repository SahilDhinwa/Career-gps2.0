export interface PrivateAsset {
  slug: string;
  objectPath: string;
  title: string;
  rightsStatus: "unverified" | "verified";
}

// BAMS resources are free. Rights status controls whether each file can be delivered.
export const PRIVATE_ASSETS: readonly PrivateAsset[] = [
  { slug: "notes-pharmacology-revision", objectPath: "notepdfs/pharmacologyrevision.pdf", title: "Pharmacology Quick Revision", rightsStatus: "verified" },
  { slug: "notes-pharmacology", objectPath: "notepdfs/Pharmacology notes.pdf", title: "Pharmacology Notes", rightsStatus: "verified" },
  { slug: "notes-maharasa", objectPath: "notepdfs/maharasa.pdf", title: "Maharasa Classification", rightsStatus: "verified" },
  { slug: "notes-uparasa", objectPath: "notepdfs/uparasa.pdf", title: "Uparasa Classification", rightsStatus: "verified" },
  { slug: "notes-sadharanarasa", objectPath: "notepdfs/sadharanarasa.pdf", title: "Sadharanarasa Classification", rightsStatus: "verified" },
  { slug: "papers-2021-all", objectPath: "pdfs/batch-2021-all-papers.pdf", title: "BAMS 2nd Prof All Papers (2021)", rightsStatus: "verified" },
  { slug: "papers-2021-dg-answers", objectPath: "pdfs/DG 21 batch answers.pdf", title: "Dravyaguna Paper 1 Answers (2021)", rightsStatus: "verified" },
  { slug: "papers-2022-all", objectPath: "pdfs/batch-2022-all-papers.pdf", title: "BAMS 2nd Prof All Papers (2022)", rightsStatus: "verified" },
  { slug: "papers-2022-dg-answers", objectPath: "pdfs/DG 22 batch answer.pdf", title: "Dravyaguna Paper 1 Answers (2022)", rightsStatus: "verified" },
  { slug: "papers-2023-dg-1", objectPath: "pdfs/dg-1(2023).pdf", title: "Dravyaguna Paper 1 (2023)", rightsStatus: "verified" },
  { slug: "papers-2023-dg-2", objectPath: "pdfs/dg-2(2023).pdf", title: "Dravyaguna Paper 2 (2023)", rightsStatus: "verified" },
  { slug: "papers-back-2021-2022", objectPath: "pdfs/batch2021and2022backpapers.pdf", title: "BAMS Back Papers (2021-2022)", rightsStatus: "verified" },
  { slug: "papers-2023-rasa-1", objectPath: "pdfs/ras-paper-1(2023).pdf", title: "Rasa Shastra Paper 1 (2023)", rightsStatus: "verified" },
  { slug: "papers-2023-rasa-2", objectPath: "pdfs/ras-paper-2(2023).pdf", title: "Rasa Shastra Paper 2 (2023)", rightsStatus: "verified" },
  { slug: "papers-2023-rog-nidan-1", objectPath: "pdfs/rog-nidan-1(2023).pdf", title: "Rog Nidan Paper 1 (2023)", rightsStatus: "verified" },
  { slug: "practical-analytical-record", objectPath: "practical_pdfs/rs bk analytical prctical record book - Copy.pdf", title: "Analytical Practical Record Book", rightsStatus: "verified" },
  { slug: "practical-non-lecture", objectPath: "practical_pdfs/RASASHASTRA non lac record.pdf", title: "Non-Lecture Activity Record", rightsStatus: "verified" },
  { slug: "practical-pharmacy-visit", objectPath: "practical_pdfs/pharmacy visit report.pdf", title: "Pharmacy Visit Report", rightsStatus: "verified" },
  { slug: "practical-hospital-ipd", objectPath: "practical_pdfs/Hospital IPD Visit Practical Format.pdf", title: "Hospital IPD Visit Practical Format", rightsStatus: "verified" },
  { slug: "practical-market-survey", objectPath: "practical_pdfs/MARKET SURVEY FORM.pdf", title: "Market Survey Form", rightsStatus: "verified" },
] as const;

export function getPrivateAsset(slug: string): PrivateAsset | undefined {
  return PRIVATE_ASSETS.find((asset) => asset.slug === slug);
}

export function privateAssetUrl(slug: string): string {
  return `/api/pro-content/${encodeURIComponent(slug)}`;
}

export function bamsPdfUrl(asset: PrivateAsset): string {
  return `/${asset.objectPath.split("/").map(encodeURIComponent).join("/")}`;
}
