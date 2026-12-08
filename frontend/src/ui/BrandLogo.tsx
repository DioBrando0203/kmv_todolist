// ============================================================================
//  BrandLogo  ·  Logo de KMV
//  - Blanco y naranja: va sobre fondo negro (barra lateral e inicio de sesión).
//  - decorative deja el texto alternativo vacío cuando al lado ya está el nombre.
// ============================================================================
import logo from '../assets/kmv-logo.png'

export function BrandLogo({ decorative = false, className }: { decorative?: boolean; className?: string }) {
  return <img src={logo} alt={decorative ? '' : 'KMV'} width={300} height={100} className={className} />
}
