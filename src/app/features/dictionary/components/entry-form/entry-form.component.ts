import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  DictionaryEntry,
  EntryInput,
  EntryStatus,
} from '../../../../core/models/dictionary-entry.model';
import { SettingsService } from '../../../../core/services/settings.service';

/**
 * نافذة إضافة/تعديل كلمة. تستخدم Reactive Forms مع تحقق بسيط
 * من الحقول الأساسية، وتصدر البيانات الجاهزة للأب فقط عند الصلاحية.
 */
@Component({
  selector: 'app-entry-form',
  imports: [ReactiveFormsModule],
  templateUrl: './entry-form.component.html',
  styleUrl: './entry-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EntryFormComponent {
  private readonly fb = inject(FormBuilder);
  readonly settings = inject(SettingsService);

  readonly open = input(false);
  readonly entry = input<DictionaryEntry | null>(null);
  readonly saving = input(false);
  readonly categorySuggestions = input<string[]>([]);

  readonly save = output<EntryInput>();
  readonly closed = output<void>();

  readonly isEdit = computed(() => this.entry() !== null);
  readonly termInput = viewChild<ElementRef<HTMLInputElement>>('termInput');

  readonly form = this.fb.nonNullable.group({
    term: ['', [Validators.required, Validators.maxLength(120)]],
    meaning: ['', [Validators.required, Validators.maxLength(2000)]],
    example: ['', [Validators.maxLength(2000)]],
    category: ['لغة عربية', [Validators.required, Validators.maxLength(80)]],
    status: ['review' as EntryStatus, [Validators.required]],
  });

  constructor() {
    // كلما فُتحت النافذة نملأ النموذج من الإدخال المراد تعديله أو نعيده فارغًا.
    effect(() => {
      if (!this.open()) {
        return;
      }
      const entry = this.entry();
      this.form.reset({
        term: entry?.term ?? '',
        meaning: entry?.meaning ?? '',
        example: entry?.example ?? '',
        category: entry?.category ?? 'لغة عربية',
        status: entry?.status ?? 'review',
      });
      setTimeout(() => this.termInput()?.nativeElement.focus(), 30);
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open() && !this.saving()) {
      this.closed.emit();
    }
  }

  onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget && !this.saving()) {
      this.closed.emit();
    }
  }

  isInvalid(controlName: 'term' | 'meaning' | 'category'): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }

  submit(): void {
    if (this.saving()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.save.emit({
      term: value.term.trim(),
      meaning: value.meaning.trim(),
      example: value.example.trim(),
      category: value.category.trim(),
      status: value.status,
    });
  }
}
