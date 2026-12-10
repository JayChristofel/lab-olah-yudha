/** Transisi halaman: konten naik halus, lalu anak-anaknya masuk bertahap (.stagger). Murni CSS — tidak bergantung hidrasi. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter stagger flex flex-col gap-3">{children}</div>;
}
