import React, { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Center } from '@react-three/drei'
import { Region } from './Region'

// Cadastre suas regiões baixadas do Figma aqui.
// Cada SVG individual (1.svg, 2.svg...) vem recortado no bounding box da
// própria camada, perdendo a posição original dentro do mapa. Para
// recuperá-la, extraímos de public/svgs/completo.svg (que tem todas as
// regiões no mesmo viewBox) o deslocamento em pixels de cada peça em
// relação ao seu arquivo individual — é isso que vai em "offset".
// "position" só ajusta a elevação (Z) de cada peça sobre a base. A cor
// de cada região vem recortada da própria imagem de fundo do mapa
// (public/textures/mapa-completo.png), não é mais uma cor sólida.
const regions = [
  { id: 'mundo', url: '/svgs/4.svg', offset: [85.5, 108.4577], position: [0, 0, 0] },
  { id: 'neve', url: '/svgs/1.svg', offset: [59.8086, 251.328], position: [0, 0, 0.22] },
  { id: 'deserto', url: '/svgs/2.svg', offset: [48.3981, 335.2878], position: [0, 0, 0.22] },
  { id: 'floresta', url: '/svgs/3.svg', offset: [53.1923, 517.4203], position: [0, 0, 0.22] },
  // Adicione as outras regiões seguindo a mesma estrutura
]

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#1a1a2e' }}>
      <Canvas camera={{ position: [0, -9, 8], fov: 45 }}>
        {/* Iluminação para dar o aspecto 3D */}
        <ambientLight intensity={0.7} />
        <directionalLight position={[10, 10, 10]} intensity={1.5} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />

        <Suspense fallback={null}>
          <Center rotation={[-Math.PI / 6, 0, 0]}>
            {regions.map((region) => (
              <Region
                key={region.id}
                url={region.url}
                offset={region.offset}
                position={region.position}
              />
            ))}
          </Center>
        </Suspense>

        {/* Permite rotacionar e dar zoom com o mouse no mapa */}
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  )
}