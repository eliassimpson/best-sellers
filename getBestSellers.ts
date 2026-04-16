import { DBRepo } from "./DBRepo.ts";

interface Book {
  title: string;
  author: string;
}

async function storeBestSellerBooks() {
  const url = "https://api.nytimes.com/svc/books/v3/lists/overview.json";
  const urlWithKey = url + "?api-key=" + Deno.env.get("API_KEY");
  // console.log(urlWithKey);

  const response = await fetch(urlWithKey);
  const lists = await response.json().then((body) => body.results.lists);

  const dbRepo = new DBRepo();
  dbRepo.startClient();

  for (const list of lists) {
    console.log(list.display_name);
    const listId = await dbRepo.addList(list.display_name);
    await addListBooks(list.books, dbRepo, listId);
  }

  dbRepo.stopClient();
}

const addListBooks = async (books: Book[], repo: DBRepo, listId: number) => {
  for (const book of books) {
    const authors = book.author.split(" and ");

    const authorIds = await repo.addAuthor(authors);
    const bookId = await repo.addBook(book.title, listId);
    await repo.addBookAuthorAssociation(authorIds, bookId);
  }
};

storeBestSellerBooks();
