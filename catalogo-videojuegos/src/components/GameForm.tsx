import { useEffect, useState, type FormEvent } from 'react';
import type { Genero, Plataforma, Videojuego, VideojuegoInput } from '../types/game';

interface GameFormProps {
  initialGame?: Videojuego | null;
  plataformas?: Plataforma[];
  generos?: Genero[];
  submitting?: boolean;
  onSubmitGame: (payload: VideojuegoInput) => Promise<void>;
  onCancel?: () => void;
}

interface FormErrors {
  titulo?: string;
  plataforma?: string;
  genero?: string;
  generoSecundario?: string;
  anio?: string;
  precio?: string;
}

const DEFAULT_PLATFORMS = ['PC', 'PlayStation 5', 'Xbox Series X|S', 'Nintendo Switch'];
const DEFAULT_GENRES = [
  'RPG',
  'Acción',
  'Roguelike',
  'Estrategia',
  'Deportes',
  'Aventura',
  'Terror',
  'Indie',
  'Carreras',
];

const MAX_YEAR = Math.max(2027, new Date().getFullYear() + 1);
const MAX_PRICE = 999999.99;

function parsePriceInput(raw: string): number {
  return Number(raw.replace(',', '.').trim());
}

export default function GameForm({
  initialGame = null,
  plataformas = [],
  generos = [],
  submitting = false,
  onSubmitGame,
  onCancel,
}: GameFormProps) {
  const [titulo, setTitulo] = useState<string>('');
  const [plataforma, setPlataforma] = useState<string>('');
  const [genero, setGenero] = useState<string>('');
  const [generoSecundario, setGeneroSecundario] = useState<string>('');
  const [anio, setAnio] = useState<string>('2025');
  const [precio, setPrecio] = useState<string>('0.00');
  const [errors, setErrors] = useState<FormErrors>({});

  const platformOptions =
    plataformas.length > 0 ? plataformas.map((p) => p.nombre) : DEFAULT_PLATFORMS;
  const genreOptions =
    generos.length > 0 ? generos.map((g) => g.nombre) : DEFAULT_GENRES;

  useEffect(() => {
    if (initialGame) {
      const parts = initialGame.genero
        .split(',')
        .map((g) => g.trim())
        .filter(Boolean);
      setTitulo(initialGame.titulo);
      setPlataforma(initialGame.plataforma);
      setGenero(parts[0] ?? '');
      setGeneroSecundario(parts[1] ?? '');
      setAnio(String(initialGame.anio));
      setPrecio(String(initialGame.precio).replace(',', '.'));
      setErrors({});
    } else {
      setTitulo('');
      setPlataforma('');
      setGenero('');
      setGeneroSecundario('');
      setAnio('2025');
      setPrecio('0.00');
      setErrors({});
    }
  }, [initialGame]);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedTitle = titulo.trim();
    const trimmedPlatform = plataforma.trim();
    const trimmedGenre = genero.trim();
    const trimmedSecondGenre = generoSecundario.trim();
    const parsedYear = Number(anio);
    const parsedPrice = parsePriceInput(precio);

    if (!trimmedTitle) {
      nextErrors.titulo = 'El título es obligatorio.';
    } else if (trimmedTitle.length < 2) {
      nextErrors.titulo = 'El título debe tener al menos 2 caracteres.';
    }

    if (!trimmedPlatform) {
      nextErrors.plataforma = 'La plataforma es obligatoria.';
    } else if (trimmedPlatform.length < 2) {
      nextErrors.plataforma = 'La plataforma debe tener al menos 2 caracteres.';
    }

    if (!trimmedGenre) {
      nextErrors.genero = 'El género principal es obligatorio.';
    } else if (trimmedGenre.length < 2) {
      nextErrors.genero = 'El género debe tener al menos 2 caracteres.';
    }

    if (trimmedSecondGenre) {
      if (trimmedSecondGenre.length < 2) {
        nextErrors.generoSecundario = 'El segundo género debe tener al menos 2 caracteres.';
      } else if (trimmedSecondGenre.toLowerCase() === trimmedGenre.toLowerCase()) {
        nextErrors.generoSecundario = 'El segundo género debe ser distinto al principal.';
      }
    }

    if (!anio.trim() || !Number.isInteger(parsedYear)) {
      nextErrors.anio = 'Ingresa un año válido en formato numérico.';
    } else if (parsedYear < 1970 || parsedYear > MAX_YEAR) {
      nextErrors.anio = `El año debe estar entre 1970 y ${MAX_YEAR}.`;
    }

    if (!precio.replace(',', '.').trim() || Number.isNaN(parsedPrice)) {
      nextErrors.precio = 'Ingresa un precio válido.';
    } else if (parsedPrice < 0 || parsedPrice > MAX_PRICE) {
      nextErrors.precio = `El precio debe estar entre 0 y ${MAX_PRICE}.`;
    }

    return nextErrors;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const combinedGenres = generoSecundario.trim()
      ? `${genero.trim()}, ${generoSecundario.trim()}`
      : genero.trim();

    const cleanPrice = Number(parsePriceInput(precio).toFixed(2));

    const payload: VideojuegoInput = {
      ...(initialGame ? { id: initialGame.id } : {}),
      titulo: titulo.trim(),
      plataforma: plataforma.trim(),
      genero: combinedGenres,
      anio: Number(anio),
      precio: cleanPrice,
    };

    await onSubmitGame(payload);

    if (!initialGame) {
      setTitulo('');
      setPlataforma('');
      setGenero('');
      setGeneroSecundario('');
      setAnio('2025');
      setPrecio('0.00');
      setErrors({});
    }
  };

  return (
    <form onSubmit={handleSubmit} className="game-form" noValidate>
      <h2>{initialGame ? 'Editar Videojuego' : 'Registrar Nuevo Videojuego'}</h2>

      <div className="form-field">
        <label htmlFor="titulo">Título del videojuego</label>
        <input
          id="titulo"
          name="titulo"
          type="text"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          placeholder="Ej. Cyberpunk 2077"
          aria-invalid={Boolean(errors.titulo)}
          aria-describedby={errors.titulo ? 'error-titulo' : undefined}
        />
        {errors.titulo && (
          <span id="error-titulo" className="field-error" role="alert">
            {errors.titulo}
          </span>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="plataforma">Plataforma</label>
        <input
          id="plataforma"
          name="plataforma"
          list="plataformas-sugeridas"
          type="text"
          value={plataforma}
          onChange={(e) => setPlataforma(e.target.value)}
          placeholder="Ej. PC o PlayStation 5"
          aria-invalid={Boolean(errors.plataforma)}
          aria-describedby={errors.plataforma ? 'error-plataforma' : undefined}
        />
        <datalist id="plataformas-sugeridas">
          {platformOptions.map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>
        {errors.plataforma && (
          <span id="error-plataforma" className="field-error" role="alert">
            {errors.plataforma}
          </span>
        )}
      </div>

      <div className="form-row">
        <div className="form-field">
          <label htmlFor="genero">Género principal</label>
          <input
            id="genero"
            name="genero"
            list="generos-sugeridos"
            type="text"
            value={genero}
            onChange={(e) => setGenero(e.target.value)}
            placeholder="Ej. RPG"
            aria-invalid={Boolean(errors.genero)}
            aria-describedby={errors.genero ? 'error-genero' : undefined}
          />
          {errors.genero && (
            <span id="error-genero" className="field-error" role="alert">
              {errors.genero}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="genero-secundario">Segundo género (opcional)</label>
          <input
            id="genero-secundario"
            name="generoSecundario"
            list="generos-sugeridos"
            type="text"
            value={generoSecundario}
            onChange={(e) => setGeneroSecundario(e.target.value)}
            placeholder="Ej. Acción"
            aria-invalid={Boolean(errors.generoSecundario)}
            aria-describedby={
              errors.generoSecundario ? 'error-genero-secundario' : undefined
            }
          />
          {errors.generoSecundario && (
            <span id="error-genero-secundario" className="field-error" role="alert">
              {errors.generoSecundario}
            </span>
          )}
        </div>
      </div>

      <datalist id="generos-sugeridos">
        {genreOptions.map((item) => (
          <option key={item} value={item} />
        ))}
      </datalist>

      <div className="form-row">
        <div className="form-field">
          <label htmlFor="anio">Año de lanzamiento</label>
          <input
            id="anio"
            name="anio"
            type="number"
            min={1970}
            max={MAX_YEAR}
            value={anio}
            onChange={(e) => setAnio(e.target.value)}
            aria-invalid={Boolean(errors.anio)}
            aria-describedby={errors.anio ? 'error-anio' : undefined}
          />
          {errors.anio && (
            <span id="error-anio" className="field-error" role="alert">
              {errors.anio}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="precio">Precio (USD)</label>
          <input
            id="precio"
            name="precio"
            type="number"
            step="0.01"
            min={0}
            max={MAX_PRICE}
            value={precio}
            onChange={(e) => setPrecio(e.target.value)}
            aria-invalid={Boolean(errors.precio)}
            aria-describedby={errors.precio ? 'error-precio' : undefined}
          />
          {errors.precio && (
            <span id="error-precio" className="field-error" role="alert">
              {errors.precio}
            </span>
          )}
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting
            ? 'Guardando...'
            : initialGame
              ? 'Guardar Cambios'
              : 'Agregar Videojuego'}
        </button>

        {initialGame && onCancel && (
          <button
            type="button"
            className="btn-secondary"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancelar edición
          </button>
        )}
      </div>
    </form>
  );
}