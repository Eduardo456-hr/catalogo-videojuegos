import { Helmet } from 'react-helmet-async';
import heroCover from '../assets/hero.png';

interface MetadatosProps {
  titulo: string;
  descripcion: string;
  privado?: boolean;
  imagenUrl?: string;
}

export default function Metadatos({
  titulo,
  descripcion,
  privado = false,
  imagenUrl,
}: MetadatosProps) {
  const urlActual =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '';

  const fallbackImg =
    typeof window !== 'undefined'
      ? new URL(heroCover, window.location.origin).href
      : heroCover;

  const imagenOg = imagenUrl || fallbackImg;
  const fullTitle = `${titulo} | GameVault`;

  return (
    <Helmet htmlAttributes={{ lang: 'es' }}>
      <title>{fullTitle}</title>
      <meta name="description" content={descripcion} />
      <meta
        name="robots"
        content={privado ? 'noindex, nofollow' : 'index, follow'}
      />
      {urlActual && <link rel="canonical" href={urlActual} />}
      <meta property="og:site_name" content="GameVault" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={descripcion} />
      <meta property="og:type" content="website" />
      {urlActual && <meta property="og:url" content={urlActual} />}
      <meta property="og:image" content={imagenOg} />
      <meta
        property="og:image:alt"
        content={`Vista previa de ${titulo} en GameVault`}
      />
    </Helmet>
  );
}