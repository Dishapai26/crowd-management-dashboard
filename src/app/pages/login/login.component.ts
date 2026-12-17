import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  email = '';
  password = '';
  errorMessage = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router) {}

  async onLogin() {
    this.errorMessage = '';
    this.loading = true;

    try {
      await this.auth.login(this.email, this.password);
      this.router.navigate(['/']);
    } catch (err) {
      console.log(err);
      this.errorMessage = 'Login failed. Please check your email and password.';
    }

    this.loading = false;
  }
}
