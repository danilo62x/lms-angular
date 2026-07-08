import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Auth (blank layout) — matched before the layout shells
  { path: 'login', loadComponent: () => import('./pages/public/login.component').then((m) => m.LoginPageComponent) },
  { path: 'registro', loadComponent: () => import('./pages/public/register.component').then((m) => m.RegisterPageComponent) },
  { path: 'esqueci-senha', loadComponent: () => import('./pages/public/forgot-password.component').then((m) => m.ForgotPasswordPageComponent) },

  // Student app (guarded, sidebar + topbar)
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./components/layout/app-layout.component').then((m) => m.AppLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/app/dashboard.component').then((m) => m.DashboardPageComponent) },
      { path: 'meus-cursos', loadComponent: () => import('./pages/app/my-courses.component').then((m) => m.MyCoursesPageComponent) },
      { path: 'curso/:slug/aula/:id', loadComponent: () => import('./pages/app/lesson-player.component').then((m) => m.LessonPlayerPageComponent) },
      { path: 'quiz/:id', loadComponent: () => import('./pages/app/quiz.component').then((m) => m.QuizPageComponent) },
      { path: 'certificados', loadComponent: () => import('./pages/app/certificates.component').then((m) => m.CertificatesPageComponent) },
      { path: 'perfil', loadComponent: () => import('./pages/app/profile.component').then((m) => m.ProfilePageComponent) },
    ],
  },

  // Public site (navbar + footer)
  {
    path: '',
    loadComponent: () => import('./components/layout/public-layout.component').then((m) => m.PublicLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/public/landing.component').then((m) => m.LandingPageComponent) },
      { path: 'cursos', loadComponent: () => import('./pages/public/catalog.component').then((m) => m.CatalogPageComponent) },
      { path: 'categoria/:slug', loadComponent: () => import('./pages/public/category.component').then((m) => m.CategoryPageComponent) },
      { path: 'busca', loadComponent: () => import('./pages/public/search.component').then((m) => m.SearchPageComponent) },
      { path: 'curso/:slug', loadComponent: () => import('./pages/public/course.component').then((m) => m.CoursePageComponent) },
      { path: 'sobre', loadComponent: () => import('./pages/public/about.component').then((m) => m.AboutPageComponent) },
      { path: 'contato', loadComponent: () => import('./pages/public/contact.component').then((m) => m.ContactPageComponent) },
    ],
  },

  // 404
  { path: '**', loadComponent: () => import('./pages/app/not-found.component').then((m) => m.NotFoundPageComponent) },
];
