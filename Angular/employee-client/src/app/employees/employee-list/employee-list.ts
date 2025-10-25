import { Component, OnInit } from '@angular/core';
import { EmployeeService} from '../../services/employee';
import { Router, RouterModule } from '@angular/router';
import { Employee } from '../../models/employee.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';


@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, MatSnackBarModule],
  templateUrl: './employee-list.html',
  styleUrls: ['./employee-list.scss']
})
export class EmployeeList {
  // raw data from API
  private allEmployees: Employee[] = [];
  // UI/filtered
  employees: Employee[] = [];
  loading = false;
  error = '';
  // paging
  page = 1;
  pageSize = 6;           // items per page (changeable)
  totalPages = 1;
  totalItems = 0;

  // search
  searchTerm = '';

  constructor(
    private employeeService: EmployeeService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.loading = true;
    this.employeeService.getEmployees().subscribe({
      next: (data) => {
        this.allEmployees = data || [];
        this.totalItems = this.allEmployees.length;
        this.totalPages = Math.max(1, Math.ceil(this.totalItems / this.pageSize));
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.message || 'Failed to load employees';
        this.loading = false;
      }
    });
  }
  applyFilters(): void {
    const term = (this.searchTerm || '').trim().toLowerCase();
    let filtered = this.allEmployees;
    if (term) {
      filtered = this.allEmployees.filter(e =>
        (e.name || '').toString().toLowerCase().includes(term) ||
        (e.position || '').toString().toLowerCase().includes(term) ||
        (e.department || '').toString().toLowerCase().includes(term)
      );
    }

    this.totalItems = filtered.length;
    this.totalPages = Math.max(1, Math.ceil(this.totalItems / this.pageSize));
    if (this.page > this.totalPages) this.page = this.totalPages;
    const start = (this.page - 1) * this.pageSize;
    this.employees = filtered.slice(start, start + this.pageSize);
  }

  onSearchChange() {
    this.page = 1;
    this.applyFilters();
  }

  changePage(newPage: number) {
    if (newPage < 1 || newPage > this.totalPages) return;
    this.page = newPage;
    this.applyFilters();
  }

  previous() { this.changePage(this.page - 1); }
  next() { this.changePage(this.page + 1); }

  addEmployee() { this.router.navigate(['/employees/new']); }
  editEmployee(id?: number) { if (id != null) this.router.navigate(['/employees', id, 'edit']); }

  deleteEmployee(id?: number) {
    if (id == null) return;
    if (!confirm('Delete this employee?')) return;
    this.employeeService.deleteEmployee(id).subscribe({
      next: () => {
        this.snackBar.open('Employee deleted', 'OK', { duration: 2500 });
        this.loadEmployees();
      },
      error: (err) => {
        this.snackBar.open('Delete failed: ' + (err?.message || ''), 'OK', { duration: 4000 });
      }
    });
  }
}