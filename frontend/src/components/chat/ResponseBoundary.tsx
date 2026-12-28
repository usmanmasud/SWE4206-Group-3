import type { ComponentType } from 'react'
import {
  FallbackErrorCard,
  FallbackResponseRenderer,
} from './FallbackResponses'
import type { ErrorCardProps, ResponseRendererProps } from './responseContract'

interface ResponseComponentsModule {
  ResponseRenderer?: ComponentType<ResponseRendererProps>
  ErrorCard?: ComponentType<ErrorCardProps>
}

// Part B owns src/components/responses/**. Once their files land, the eager
// glob picks up their exports without changing Part A call sites. Until then
// the faithful Part A fallback keeps the integrated app usable.
const responseModules = import.meta.glob<ResponseComponentsModule>(
  [
    '../responses/index.{ts,tsx}',
    '../responses/ResponseRenderer.{ts,tsx}',
    '../responses/ErrorCard.{ts,tsx}',
  ],
  { eager: true },
)

let partBResponseRenderer: ComponentType<ResponseRendererProps> | undefined
let partBErrorCard: ComponentType<ErrorCardProps> | undefined

for (const module of Object.values(responseModules)) {
  if (
    !partBResponseRenderer &&
    typeof module.ResponseRenderer === 'function'
  ) {
    partBResponseRenderer = module.ResponseRenderer
  }
  if (!partBErrorCard && typeof module.ErrorCard === 'function') {
    partBErrorCard = module.ErrorCard
  }
}

export const ResponseRenderer =
  partBResponseRenderer ?? FallbackResponseRenderer

export const ErrorCard = partBErrorCard ?? FallbackErrorCard
