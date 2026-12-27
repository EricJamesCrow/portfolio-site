import { Metadata } from 'next'
import PortfolioPage from "@/components/portfolio/page";

// lib
import prisma from '@/lib/prisma';
import { projects as staticProjects } from '@/lib/projects';
import savedProjects from '@/lib/saved-projects.json';

// types
import { Project } from '@/lib/types/projects'

export const metadata: Metadata = {
    title: 'Portfolio | CrowDevelopment, LLC',
    description: 'Portfolio of CrowDevelopment, LLC.',
  }

// Rebuild the page from the database at most once an hour.
export const revalidate = 3600;

// Reads the database directly. If it can't be reached (during a build, for
// example), use the saved copy of the list so the page still has its projects.
async function getProjects(): Promise<Project[]> {
    try {
        const rows = await prisma.project.findMany();
        const staticProjectMap = new Map<number, Project>(staticProjects.map(project => [project.id, project]));

        return rows.map(row => staticProjectMap.get(row.id) || {
            ...row,
            url: row.url ?? '',
            image: row.image ?? '',
            createdAt: row.createdAt.toISOString(),
            updatedAt: row.updatedAt.toISOString(),
        });
    } catch (error) {
        console.error('Could not read projects from the database, using the saved list:', error);
        return [...savedProjects, ...staticProjects];
    }
}

export default async function Portfolio() {
    const projects = await getProjects();

    return (
        <PortfolioPage projects={projects}/>
    );
}
