import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../config';

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private http: HttpClient, private router: Router) {}

  getToken() {
    return localStorage.getItem('token');
  }

  isLoggedIn() {
    return !!this.getToken();
  }

  async login(email: string, password: string) {
    const res: any = await firstValueFrom(
      this.http.post(API_URL + '/api/auth/login', { email: email, password: password })
    );

    // check the exact name of the token field in Swagger
    const token = res.token || res.accessToken || res.data?.token;
    if (!token) {
      throw new Error('Token not found in response');
    }
    localStorage.setItem('token', token);
  }

  logout() {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}
