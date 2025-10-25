import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { EmployeeService } from '../../services/employee';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Employee } from '../../models/employee.model';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './employee-form.html',
  styleUrls: ['./employee-form.scss']
})
export class EmployeeForm {
  form!: FormGroup;
  id?: number;
  isEdit = false;
  loading = false;
  error = '';

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    // Initialize form
    this.form = this.fb.group({
      name: ['', [Validators.required]],
      position: ['', Validators.required],
      department: [''],
      salary: [0, [Validators.required, Validators.min(0)]]
    });

    // Check if editing
    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      if (idParam && idParam !== 'new') {
        this.isEdit = true;
        this.id = +idParam;
        this.loading = true;
        this.employeeService.getEmployeeById(this.id).subscribe({
          next: (emp) => {
            this.form.patchValue(emp);
            this.loading = false;
          },
          error: (err) => {
            this.error = err?.message || 'Failed to load employee';
            this.loading = false;
          }
        });
      }
    });
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload: Employee = {
    ...this.form.value,
    id: this.isEdit && this.id ? this.id : undefined 
  };

    if (this.isEdit && this.id != null) {
    this.employeeService.updateEmployee(this.id, payload).subscribe({
      next: () => { 
        alert('Employee updated successfully!');
        this.router.navigate(['/employees']); 
      },
      error: (err) => alert('Update failed: ' + (err?.message || err))
    });
  } else {
    this.employeeService.addEmployee(payload).subscribe({
      next: () => { 
        alert('Employee added successfully!');
        this.router.navigate(['/employees']); 
      },
      error: (err) => alert('Add failed: ' + (err?.message || err))
    });
  }
  }
  cancel() {
  this.router.navigate(['/employees']);
  }
}
