import fs from 'fs/promises'
import matter from 'gray-matter'
import path from 'path'

export interface Project {
  slug: string
  name: string
  description: string
  date: string
  ongoing?: boolean
  tags: string[]
  image?: {
    src: string
    alt: string
    width: number
    height: number
  }
  video?: {
    light: { src: string, poster: string }
    dark: { src: string, poster: string }
  }
}

export async function getAllProjects(): Promise<Project[]> {
  const dir = path.join(process.cwd(), 'app', '(site)', 'projects')
  const files = await fs.readdir(dir)
  const mdxFiles = files.filter((f) => f.endsWith('.mdx'))
  const projects = await Promise.all(
    mdxFiles.map(async (fileName) => {
      const slug = fileName.replace(/\.mdx$/, '')
      const filePath = path.join(dir, fileName)
      const fileContent = await fs.readFile(filePath, 'utf8')
      const { data } = matter(fileContent)
      return { slug, ...data } as Project
    })
  )
  return projects.sort((a, b) =>
    Number(!!b.ongoing) - Number(!!a.ongoing) || new Date(b.date).getTime() - new Date(a.date).getTime()
  )
}
