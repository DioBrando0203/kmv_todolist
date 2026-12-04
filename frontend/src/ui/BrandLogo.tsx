import logo from '../assets/kmv-logo.png'

export function BrandLogo({ decorative = false }: { decorative?: boolean }) {
  return <span className="brand-logo">
    <img src={logo} alt={decorative ? '' : 'KMV'} width={300} height={100} />
  </span>
}
