import React from 'react';
import { DogBreedId } from '../data/dogs';

interface DogAvatarProps {
  breed: DogBreedId;
  size?: number | string;
  className?: string;
  happy?: boolean;
}

/**
 * Handcrafted cozy vector illustrations for all 9 collectible dog breeds.
 */
export const DogAvatar: React.FC<DogAvatarProps> = ({
  breed,
  size = '100%',
  className = '',
  happy = false,
}) => {
  const stroke = '#3A2417';

  const renderEyes = (eyeColor = '#2E1E15', highlight = '#FFFFFF') => {
    if (happy) {
      return (
        <g stroke={stroke} strokeWidth="3.2" strokeLinecap="round" fill="none">
          <path d="M 30 48 Q 35 42 40 48" />
          <path d="M 60 48 Q 65 42 70 48" />
        </g>
      );
    }
    return (
      <g>
        <circle cx="35" cy="48" r="4.6" fill={eyeColor} />
        <circle cx="33.4" cy="46.3" r="1.6" fill={highlight} />
        <circle cx="65" cy="48" r="4.6" fill={eyeColor} />
        <circle cx="63.4" cy="46.3" r="1.6" fill={highlight} />
      </g>
    );
  };

  const renderCheeks = (color = '#FF9E9E') => (
    <g opacity="0.55">
      <ellipse cx="26" cy="56" rx="5.2" ry="3.2" fill={color} />
      <ellipse cx="74" cy="56" rx="5.2" ry="3.2" fill={color} />
    </g>
  );

  const renderSnout = (muzzleFill = '#FFF8EE', noseFill = '#3A2417') => (
    <g>
      <ellipse cx="50" cy="60" rx="14" ry="10.5" fill={muzzleFill} />
      {/* Nose */}
      <path
        d="M 45.2 55.2 Q 50 53 54.8 55.2 Q 55.2 58.6 50 60.4 Q 44.8 58.6 45.2 55.2 Z"
        fill={noseFill}
      />
      {/* Happy smile */}
      <path
        d="M 43 63 Q 46.5 67 50 63 Q 53.5 67 57 63"
        fill="none"
        stroke={stroke}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );

  switch (breed) {
    case 'shiba':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-label="Shiba Inu">
          {/* Pointed Ears */}
          <path d="M 22 44 L 18 14 L 42 28 Z" fill="#E69245" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M 24 37 L 22 20 L 36 29 Z" fill="#FFD9B8" />
          <path d="M 78 44 L 82 14 L 58 28 Z" fill="#E69245" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M 76 37 L 78 20 L 64 29 Z" fill="#FFD9B8" />
          {/* Head */}
          <ellipse cx="50" cy="54" rx="34" ry="30" fill="#E69245" stroke={stroke} strokeWidth="3.2" />
          {/* Cream Shiba Mask */}
          <path
            d="M 18 58 Q 22 46 37 52 Q 50 48 63 52 Q 78 46 82 58 Q 78 82 50 83 Q 22 82 18 58 Z"
            fill="#FFF6E8"
          />
          {/* Iconic eyebrow dots */}
          <ellipse cx="36" cy="38" rx="3.8" ry="2.4" fill="#FFF6E8" />
          <ellipse cx="64" cy="38" rx="3.8" ry="2.4" fill="#FFF6E8" />
          {renderCheeks()}
          {renderEyes()}
          {renderSnout('#FFF6E8')}
        </svg>
      );

    case 'corgi':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-label="Corgi">
          {/* Huge perky rounded Corgi ears */}
          <path d="M 21 44 Q 8 18 22 10 Q 36 8 43 31 Z" fill="#E28D3F" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M 23 38 Q 15 20 24 16 Q 32 15 37 31 Z" fill="#FCD2C7" />
          <path d="M 79 44 Q 92 18 78 10 Q 64 8 57 31 Z" fill="#E28D3F" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M 77 38 Q 85 20 76 16 Q 68 15 63 31 Z" fill="#FCD2C7" />
          {/* Fluffy Head */}
          <ellipse cx="50" cy="56" rx="33" ry="28" fill="#E28D3F" stroke={stroke} strokeWidth="3.2" />
          {/* Classic Corgi white blaze & lower cheeks */}
          <path
            d="M 45 29 Q 50 28 55 29 L 58 50 Q 75 52 81 62 Q 76 83 50 84 Q 24 83 19 62 Q 25 52 42 50 Z"
            fill="#FFFFFF"
          />
          {renderCheeks('#FF9898')}
          {renderEyes()}
          {renderSnout('#FFFFFF')}
          {/* Cute tiny tongue */}
          <path d="M 47.2 65 Q 50 72 52.8 65 Z" fill="#FF7B89" />
        </svg>
      );

    case 'golden':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-label="Golden Retriever">
          {/* Floppy Golden Ears */}
          <path d="M 24 34 Q 8 42 12 66 Q 16 74 26 68 Q 30 56 29 40 Z" fill="#D4953A" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M 76 34 Q 92 42 88 66 Q 84 74 74 68 Q 70 56 71 40 Z" fill="#D4953A" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
          {/* Warm Golden Head */}
          <ellipse cx="50" cy="53" rx="31" ry="30" fill="#F2C066" stroke={stroke} strokeWidth="3.2" />
          {/* Soft forehead shine */}
          <ellipse cx="50" cy="36" rx="14" ry="8" fill="#F9D58B" opacity="0.65" />
          {renderCheeks('#F5957E')}
          {renderEyes('#3B2416')}
          {renderSnout('#FBE4AE')}
          {/* Sweet smile tongue */}
          <path d="M 47 65 Q 50 71 53 65 Z" fill="#FF8590" />
        </svg>
      );

    case 'poodle':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-label="Toy Poodle">
          {/* Fluffy curly ears */}
          <g fill="#B96E3C" stroke={stroke} strokeWidth="3">
            <circle cx="19" cy="48" r="10" />
            <circle cx="17" cy="60" r="9.5" />
            <circle cx="23" cy="68" r="8" />
            <circle cx="81" cy="48" r="10" />
            <circle cx="83" cy="60" r="9.5" />
            <circle cx="77" cy="68" r="8" />
          </g>
          {/* Head */}
          <circle cx="50" cy="55" r="28" fill="#D68A52" stroke={stroke} strokeWidth="3.2" />
          {/* Fluffy topknot cloud */}
          <g fill="#E39B64" stroke={stroke} strokeWidth="3">
            <circle cx="38" cy="28" r="10.5" />
            <circle cx="50" cy="24" r="12" />
            <circle cx="62" cy="28" r="10.5" />
          </g>
          {/* Blend topknot */}
          <ellipse cx="50" cy="30" rx="19" ry="9" fill="#E39B64" />
          {renderCheeks('#FF9A8B')}
          {renderEyes()}
          {renderSnout('#F5C89E')}
        </svg>
      );

    case 'frenchie':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-label="French Bulldog">
          {/* Iconic Bat Ears */}
          <path d="M 22 44 Q 12 16 27 11 Q 42 10 42 32 Z" fill="#E8D2B7" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M 25 38 Q 18 20 28 17 Q 36 16 37 32 Z" fill="#F2B8B5" />
          <path d="M 78 44 Q 88 16 73 11 Q 58 10 58 32 Z" fill="#E8D2B7" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M 75 38 Q 82 20 72 17 Q 64 16 63 32 Z" fill="#F2B8B5" />
          {/* Broad Frenchie Head */}
          <rect x="19" y="29" width="62" height="53" rx="26" fill="#EDE0CE" stroke={stroke} strokeWidth="3.2" />
          {/* Cute dark ear-side patch */}
          <ellipse cx="34" cy="48" rx="11" ry="10" fill="#D5BDA0" opacity="0.6" />
          {/* Cute dark muzzle */}
          <ellipse cx="50" cy="61" rx="17" ry="12" fill="#7D6B5E" opacity="0.3" />
          {renderCheeks('#F59D9D')}
          {renderEyes()}
          {renderSnout('#F6EFE5', '#2F2520')}
        </svg>
      );

    case 'dachshund':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-label="Dachshund">
          {/* Long silky drooping ears */}
          <path d="M 24 35 Q 8 44 10 73 Q 14 84 25 76 Q 31 62 29 42 Z" fill="#5D3A24" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M 76 35 Q 92 44 90 73 Q 86 84 75 76 Q 69 62 71 42 Z" fill="#5D3A24" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
          {/* Sleek Head */}
          <ellipse cx="50" cy="52" rx="29" ry="30" fill="#7B4B2E" stroke={stroke} strokeWidth="3.2" />
          {/* Tan Dachshund eyebrows & muzzle markings */}
          <ellipse cx="36" cy="39" rx="4.5" ry="2.8" fill="#E4A364" />
          <ellipse cx="64" cy="39" rx="4.5" ry="2.8" fill="#E4A364" />
          <ellipse cx="33" cy="61" rx="8" ry="6.5" fill="#E4A364" />
          <ellipse cx="67" cy="61" rx="8" ry="6.5" fill="#E4A364" />
          {renderCheeks('#FF9882')}
          {renderEyes('#24140C')}
          {renderSnout('#E4A364', '#2C1910')}
        </svg>
      );

    case 'husky':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-label="Siberian Husky">
          {/* Sharp pointed ears */}
          <path d="M 23 42 L 19 12 L 43 28 Z" fill="#637487" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M 25 36 L 23 19 L 37 29 Z" fill="#F2D7D5" />
          <path d="M 77 42 L 81 12 L 57 28 Z" fill="#637487" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M 75 36 L 77 19 L 63 29 Z" fill="#F2D7D5" />
          {/* Head */}
          <ellipse cx="50" cy="54" rx="33" ry="29" fill="#637487" stroke={stroke} strokeWidth="3.2" />
          {/* White Husky mask */}
          <path
            d="M 22 57 Q 22 41 36 42 Q 45 43 50 51 Q 55 43 64 42 Q 78 41 78 57 Q 76 82 50 83 Q 24 82 22 57 Z"
            fill="#F9FBFC"
          />
          {/* Forehead white fleur mark */}
          <path d="M 50 32 L 46 42 L 50 46 L 54 42 Z" fill="#F9FBFC" />
          {renderCheeks('#FFB3BA')}
          {renderEyes('#3B9EE8')}
          {renderSnout('#F9FBFC', '#2B2F36')}
        </svg>
      );

    case 'samoyed':
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-label="Samoyed">
          {/* Fluffy white cloud ruff */}
          <g fill="#FFFFFF" stroke={stroke} strokeWidth="3">
            <circle cx="24" cy="54" r="14" />
            <circle cx="76" cy="54" r="14" />
            <circle cx="30" cy="70" r="13" />
            <circle cx="70" cy="70" r="13" />
            <circle cx="50" cy="74" r="15" />
          </g>
          {/* Rounded white ears */}
          <path d="M 23 42 Q 16 17 29 14 Q 40 14 42 32 Z" fill="#FFFFFF" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M 26 36 Q 22 22 30 20 Q 35 20 37 31 Z" fill="#FFD3D8" />
          <path d="M 77 42 Q 84 17 71 14 Q 60 14 58 32 Z" fill="#FFFFFF" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M 74 36 Q 78 22 70 20 Q 65 20 63 31 Z" fill="#FFD3D8" />
          {/* Main Snowball Face */}
          <ellipse cx="50" cy="54" rx="31" ry="27" fill="#FFFFFF" />
          <path d="M 25 36 Q 50 22 75 36" fill="none" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
          {renderCheeks('#FF9DB0')}
          {renderEyes('#2A2220')}
          {renderSnout('#FFFFFF', '#2A2220')}
        </svg>
      );

    case 'collie':
    default:
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-label="Border Collie">
          {/* Half-tipped Collie ears */}
          <path d="M 24 41 Q 12 20 26 16 Q 38 16 42 31 Z" fill="#2E343E" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M 76 41 Q 88 20 74 16 Q 62 16 58 31 Z" fill="#2E343E" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
          {/* Head */}
          <ellipse cx="50" cy="54" rx="32" ry="29" fill="#2E343E" stroke={stroke} strokeWidth="3.2" />
          {/* Classic Border Collie white blaze & muzzle */}
          <path
            d="M 46 27 Q 50 25 54 27 L 57 49 Q 73 53 77 65 Q 71 82 50 83 Q 29 82 23 65 Q 27 53 43 49 Z"
            fill="#FFFFFF"
          />
          {renderCheeks('#FFA1A8')}
          {renderEyes('#4A321F')}
          {renderSnout('#FFFFFF', '#1E2229')}
        </svg>
      );
  }
};

export const PawIcon: React.FC<{ size?: number | string; color?: string; className?: string }> = ({
  size = 18,
  color = 'currentColor',
  className = '',
}) => (
  <svg viewBox="0 0 32 32" width={size} height={size} className={className} fill={color} aria-hidden="true">
    <circle cx="8.5" cy="12" r="3.2" />
    <circle cx="14" cy="8.2" r="3.2" />
    <circle cx="20.5" cy="8.8" r="3.2" />
    <circle cx="25" cy="13.5" r="3" />
    <path d="M 16.2 14.5 C 11.5 14.5 9.2 19 10.6 22.8 C 11.7 25.5 14.2 25.2 16.2 24.4 C 18.2 25.2 20.8 25.5 22 22.8 C 23.4 19 21 14.5 16.2 14.5 Z" />
  </svg>
);

export const BoneIcon: React.FC<{ size?: number | string; className?: string }> = ({
  size = 18,
  className = '',
}) => (
  <svg viewBox="0 0 36 24" width={size} height={size} className={className} aria-hidden="true">
    <path
      d="M 8 6.5 C 5 4 1.8 6.2 2.2 9.4 C 2.4 10.7 3.3 11.5 4.4 12 C 3.3 12.5 2.4 13.3 2.2 14.6 C 1.8 17.8 5 20 8 17.5 C 9.3 16.4 10.2 15.3 11.6 15 L 24.4 15 C 25.8 15.3 26.7 16.4 28 17.5 C 31 20 34.2 17.8 33.8 14.6 C 33.6 13.3 32.7 12.5 31.6 12 C 32.7 11.5 33.6 10.7 33.8 9.4 C 34.2 6.2 31 4 28 6.5 C 26.7 7.6 25.8 8.7 24.4 9 L 11.6 9 C 10.2 8.7 9.3 7.6 8 6.5 Z"
      fill="#FFF5E1"
      stroke="#A86B32"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
  </svg>
);
