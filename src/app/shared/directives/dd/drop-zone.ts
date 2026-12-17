import {Directive, EventEmitter, HostBinding, HostListener, input, Output} from '@angular/core';

@Directive({
  selector: '[appDropZone]',
})
export class DropZone {

  // The directive emits a `fileDrop` event
  // with the list of files dropped on the element
  // as an JS array of `File` objects.
  @Output('appDropZone') fileDrop = new EventEmitter<Array<File>>();

  // Disable dropping on the body of the document.
  // This prevents the browser from loading the dropped files
  // using it's default behaviour if the user misses the drop zone.
  // Set this input to false if you want the browser default behaviour.
  preventBodyDrop = input<boolean>(true);

  // The `drop-zone-active` class is applied to the host
  // element when a drag is currently over the target.
  @HostBinding('class.drop-zone-active')
  active = false;

  @HostListener('drop', ['$event'])
  onDrop(event: DragEvent) {
    event.preventDefault();
    this.active = false;

    const { dataTransfer } = event;

    if (dataTransfer) {
      const files = dataTransfer.files;
      dataTransfer.clearData();
      this.fileDrop.emit(Array.from(files));

    /*
    if (dataTransfer.items) {
      const files: File[] = [];
      let i = 0
      for  (const handle of dataTransfer.items) {
        console.log("drop-zone::on-drop - content/type:", dataTransfer.items[i].type, dataTransfer.items[i].kind);
        // If dropped items aren't files, reject them
        if (dataTransfer.items[i].kind === 'file') {
          const fl = dataTransfer.items[i].getAsFile()!
          console.log(fl);
          files.push(fl);

          // const isFile =  this.itemIsFile(dataTransfer.items[i]).then((isFile) => {
          //   console.log("drop-zone::on-drop - is-file", fl.name, isFile)
          // })
        }
        i++
      }
      dataTransfer.items.clear();
      this.fileDrop.emit(files);
      console.log("drop-zone::on-drop - emitting", files)
    } else {
      const files = dataTransfer.files;
      dataTransfer.clearData();
      this.fileDrop.emit(Array.from(files));
    }
     */
    }
  }

  @HostListener('dragover', ['$event'])
  onDragOver(event: DragEvent) {
    event.stopPropagation();
    event.preventDefault();
    this.active = true;
  }

  @HostListener('dragleave', ['$event'])
  onDragLeave(event: DragEvent) {
    this.active = false;
  }

  @HostListener('body:dragover', ['$event'])
  onBodyDragOver(event: DragEvent) {
    if (this.preventBodyDrop()) {
      event.preventDefault();
      event.stopPropagation();
    }
  }
  @HostListener('body:drop', ['$event'])
  onBodyDrop(event: DragEvent) {
    if (this.preventBodyDrop()) {
      event.preventDefault();
    }
  }

}
