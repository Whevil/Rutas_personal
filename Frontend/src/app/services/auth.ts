import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl: string;
  private readonly storageKey = 'username';

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    // En el navegador usa localhost, en SSR usa el nombre del servicio Docker
    this.apiUrl = isPlatformBrowser(this.platformId)
      ? 'http://localhost:8000/api/v1'
      : 'http://app:8000/api/v1';
  }

  // 🔹 Inicio de sesión
  login(data: { username: string; password: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/userses/login`, data);
  }

  // 🔹 Registro (incluye preguntas de seguridad)
  register(data: {
    username: string;
    password: string;
    security_question1?: string;
    security_answer1?: string;
    security_question2?: string;
    security_answer2?: string;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/userses`, data);
  }

  // 🔹 Paso 1: Solicitar recuperación (envía usuario)
  recoveryStart(username: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/userses/recovery/start`, { username });
  }

  // 🔹 Paso 2: Validar respuestas de seguridad
  recoveryVerify(username: string, answers: { a1: string; a2: string }): Observable<any> {
    const body = {
      username,
      answers: [answers.a1, answers.a2], // ✅ ahora se envía como lista
    };
    console.log('📤 Body enviado a FastAPI:', body);
    return this.http.post(`${this.apiUrl}/userses/recovery/verify`, body);
  }

  // 🔹 Paso 3: Restablecer contraseña con token temporal
  recoveryReset(token: string, newPassword: string, username: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/userses/recovery/reset`, {
      token,
      username, // ✅ <-- Este campo es obligatorio
      new_password: newPassword
    });
  }
  // 🔹 Método simplificado para compatibilidad
  recoverPassword(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/userses/recovery`, data);
  }

  setSession(username: string): void {
    if (!this.canUseBrowserStorage()) {
      return;
    }
    try {
      localStorage.setItem(this.storageKey, username);
    } catch {
      // ignored
    }
  }

  clearSession(): void {
    if (!this.canUseBrowserStorage()) {
      return;
    }
    try {
      localStorage.removeItem(this.storageKey);
    } catch {
      // ignored
    }
  }

  isAuthenticated(): boolean {
    if (!this.canUseBrowserStorage()) {
      return false;
    }
    try {
      return !!localStorage.getItem(this.storageKey);
    } catch {
      return false;
    }
  }

  getCurrentUsername(): string | null {
    if (!this.canUseBrowserStorage()) {
      return null;
    }
    try {
      return localStorage.getItem(this.storageKey);
    } catch {
      return null;
    }
  }

  private canUseBrowserStorage(): boolean {
    return isPlatformBrowser(this.platformId);
  }
}

