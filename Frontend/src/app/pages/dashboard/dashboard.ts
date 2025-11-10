import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent {
  username: string | null = null;

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit() {
    this.username = this.auth.getCurrentUsername();
  }

  logout() {
    this.auth.clearSession();
    this.router.navigate(['/login']);
  }
}

