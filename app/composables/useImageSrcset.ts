import type { Project } from '../../shared/types'

export function useImageSrcset() {
  const asset = useAsset()
  return (project: Project) => project.imageWidths?.map((width, index, widths) =>
    asset(index === widths.length - 1 ? project.image! : project.image!.replace('.webp', '-' + width + '.webp')) + ' ' + width + 'w',
  ).join(', ')
}
