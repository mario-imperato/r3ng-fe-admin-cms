import {Component, ElementRef, EventEmitter, Output, ViewChild, model} from '@angular/core';
import {debounceTime, distinctUntilChanged, fromEvent, Subscription} from "rxjs";
import {tap} from "rxjs/operators";
import {MatCard, MatCardContent} from "@angular/material/card";
import {MatFormField, MatLabel, MatSuffix} from "@angular/material/form-field";
import {MatIcon} from "@angular/material/icon";
import {FormsModule} from "@angular/forms";
import {MatInput} from "@angular/material/input";

@Component({
    selector: 'app-pages-page-query-by-term',
    imports: [
        MatFormField,
        MatIcon,
        FormsModule,
        MatLabel,
        MatInput,
        MatSuffix,
    ],
    templateUrl: './pages-page-query-by-term.html',
    styleUrl: './pages-page-query-by-term.scss'
})
export class PagesPageQueryByTerm {

  queryTerm = model<string>("")
  @Output() openedAdvancedSearch = new EventEmitter();
  @Output() queryTermSelected = new EventEmitter<string>();
  @ViewChild('input') input: ElementRef | null = null;
  public keyUpSubscription?: Subscription;

  constructor() { }

  ngOnInit(): void {
  }

  ngOnDestroy(): void {
  }

  openAdvancedSearch() {
    this.openedAdvancedSearch.emit();
  }

  onQueryTerm(aTerm: string) {
    this.queryTermSelected.emit(aTerm);
  }

  ngAfterViewInit(): void {
    console.log('----------------- List Component ngAfterViewInit()');
    // if (this.query.findOptions.offset) {
    //   this.paginator.pageIndex = this.query.findOptions.offset / this.query.findOptions.limit;
    // }

    this.keyUpSubscription = fromEvent(this.input!.nativeElement, 'keyup')
        .pipe(
            debounceTime(150),
            distinctUntilChanged(),
            tap(() => {
              this.onQueryTerm(this.queryTerm()!);
            })
        )
        .subscribe();
  }

}
