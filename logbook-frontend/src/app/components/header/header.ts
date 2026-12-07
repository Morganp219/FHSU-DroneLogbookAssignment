import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { signOut } from 'firebase/auth';
import { FIREBASE_AUTH } from '../../firebase';
import { MatButtonModule } from '@angular/material/button';
import { UserService } from '../../services/user.service';

@Component({
  imports: [MatButtonModule],
  selector: 'comp-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  private auth = inject(FIREBASE_AUTH);
  private router = inject(Router);
  protected userService = inject(UserService);

  async logout() {
    await signOut(this.auth);
    await this.router.navigateByUrl('/login');
  }
}
