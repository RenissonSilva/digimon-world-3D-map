import { useMemo, useState } from 'react'
import { useLoader } from '@react-three/fiber'
import { SVGLoader } from 'three-stdlib'
import { useSpring, animated } from '@react-spring/three'
import * as THREE from 'three'

// Os SVGs exportados do Figma usam coordenadas em pixels (dezenas a
// centenas de unidades) e crescem para baixo no eixo Y. Esse fator
// encolhe tudo para caber na cena e, por ser negativo em Y, também
// inverte o eixo para o padrão do three.js (Y para cima).
const SVG_SCALE = 0.015

// Gera UVs a partir da posição absoluta de cada vértice no mapa
// completo (offset da região + coordenada local), normalizada pelo
// tamanho da textura de fundo. Assim cada região amostra exatamente o
// pedaço da imagem correspondente ao seu lugar no mapa, em vez de
// esticar a textura inteira dentro do próprio contorno.
function createMapUVGenerator(offset, textureWidth, textureHeight) {
  const toUV = (x, y) =>
    new THREE.Vector2(
      (x + offset[0]) / textureWidth,
      1 - (y + offset[1]) / textureHeight
    )

  return {
    generateTopUV(geometry, vertices, indexA, indexB, indexC) {
      return [indexA, indexB, indexC].map(
        (i) => toUV(vertices[i * 3], vertices[i * 3 + 1])
      )
    },
    generateSideWallUV(geometry, vertices, indexA, indexB, indexC, indexD) {
      return [indexA, indexB, indexC, indexD].map(
        (i) => toUV(vertices[i * 3], vertices[i * 3 + 1])
      )
    },
  }
}

export function Region({
  url,
  offset = [0, 0],
  position = [0, 0, 0],
  textureUrl = '/textures/mapa-completo.png',
}) {
  const [hovered, setHovered] = useState(false)

  // Carrega o SVG do contorno da região e a textura com a arte do mapa
  const svgData = useLoader(SVGLoader, url)
  const texture = useLoader(THREE.TextureLoader, textureUrl)

  // Transforma os caminhos 2D em Shapes
  const shapes = useMemo(
    () => svgData.paths.flatMap((path) => path.toShapes(true)),
    [svgData]
  )

  // Configuração de profundidade/volume do 3D (em unidades do SVG,
  // escalada junto com o resto pelo group abaixo), com UVs mapeadas
  // para a posição real da região dentro da textura de fundo
  const extrudeSettings = useMemo(
    () => ({
      depth: 14,
      bevelEnabled: true,
      bevelThickness: 1.4,
      bevelSize: 1.4,
      bevelSegments: 3,
      UVGenerator: createMapUVGenerator(
        offset,
        texture.image.width,
        texture.image.height
      ),
    }),
    [offset, texture]
  )

  // Animação de subida no eixo Y ao dar hover
  const { positionY } = useSpring({
    positionY: hovered ? 0.4 : 0,
    config: { mass: 1, tension: 180, friction: 12 },
  })

  return (
    <group position={position}>
      <animated.group
        position-y={positionY}
        onPointerOver={(e) => {
          e.stopPropagation() // Impede disparar o hover de regiões atrás
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
      >
        {/* Converte o espaço do SVG (px, Y para baixo) para o espaço
            da cena (unidades, Y para cima). O deslocamento "offset" (em
            px, extraído do mapa completo) precisa ser aplicado ANTES da
            escala (grupo interno), senão o valor em px seria tratado
            como unidades da cena e jogaria a peça para bem longe da
            câmera. */}
        <group scale={[SVG_SCALE, -SVG_SCALE, SVG_SCALE]}>
          <group position={[offset[0], offset[1], 0]}>
            {shapes.map((shape, i) => (
              <mesh key={i}>
                <extrudeGeometry args={[shape, extrudeSettings]} />
                <meshStandardMaterial
                  map={texture}
                  roughness={0.5}
                  metalness={0.05}
                  side={THREE.DoubleSide}
                />
              </mesh>
            ))}
          </group>
        </group>
      </animated.group>
    </group>
  )
}
