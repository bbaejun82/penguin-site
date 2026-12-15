type BrandMarkProps = { brandKo: string; brandEn: string; brandLogo: string };

export default function BrandMark({ brandKo, brandEn, brandLogo }: BrandMarkProps) {
  return <a className="brand-mark" href="/" aria-label={`${brandKo} 홈`}>
    {brandLogo ? <img className="brand-logo-image" src={brandLogo} alt="" /> : <span className="brand-icon" aria-hidden="true"><span /><span /><span /></span>}
    <span className="brand-copy"><strong>{brandKo}</strong><small>{brandEn}</small></span>
  </a>;
}
