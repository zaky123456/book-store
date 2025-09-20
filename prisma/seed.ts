import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create sample users
  const user1 = await prisma.user.upsert({
    where: { id: 'user-1' },
    update: {},
    create: {
      id: 'user-1',
      email: 'user-1@example.com',
      password: 'mock-password',
      name: 'Budi Santoso',
      role: 'CUSTOMER',
      verified: true,
    },
  });

  const user2 = await prisma.user.upsert({
    where: { id: 'user-2' },
    update: {},
    create: {
      id: 'user-2',
      email: 'user-2@example.com',
      password: 'mock-password',
      name: 'Jane Smith',
      role: 'CUSTOMER',
      verified: true,
    },
  });

  console.log('Created users:', { user1, user2 });

  // Create sample categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'fiksi' },
      update: {},
      create: {
        name: 'Fiksi',
        slug: 'fiksi',
        description: 'Buku-buku fiksi dan novel',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'non-fiksi' },
      update: {},
      create: {
        name: 'Non-Fiksi',
        slug: 'non-fiksi',
        description: 'Buku-buku non-fiksi dan edukatif',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'self-help' },
      update: {},
      create: {
        name: 'Self-Help',
        slug: 'self-help',
        description: 'Buku pengembangan diri',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'teknologi' },
      update: {},
      create: {
        name: 'Teknologi',
        slug: 'teknologi',
        description: 'Buku tentang teknologi dan pemrograman',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'bisnis' },
      update: {},
      create: {
        name: 'Bisnis',
        slug: 'bisnis',
        description: 'Buku bisnis dan keuangan',
      },
    }),
  ]);

  console.log('Created categories:', categories.map(c => c.name));

  // Create sample books
  const books = await Promise.all([
    prisma.book.upsert({
      where: { id: '1' },
      update: {},
      create: {
        id: '1',
        title: 'Laskar Pelangi',
        slug: 'laskar-pelangi',
        author: 'Penulis A',
        publisher: 'Penerbit X',
        isbn: '978-602-291-064-7',
        pages: 529,
        language: 'Bahasa Indonesia',
        publishDate: new Date('2005-01-01'),
        price: 75000,
        originalPrice: 85000,
        discount: 12,
        rating: 4.8,
        reviewCount: 1247,
        description: 'Laskar Pelangi adalah novel pertama karya Penulis A yang diterbitkan oleh Penerbit X pada tahun 2005.',
      },
    }),
    prisma.book.upsert({
      where: { id: '2' },
      update: {},
      create: {
        id: '2',
        title: 'Sang Pemimpi',
        slug: 'sang-pemimpi',
        author: 'Penulis A',
        publisher: 'Penerbit X',
        isbn: '978-602-291-065-4',
        pages: 320,
        language: 'Bahasa Indonesia',
        publishDate: new Date('2006-01-01'),
        price: 69000,
        originalPrice: 69000,
        discount: 0,
        rating: 4.6,
        reviewCount: 892,
        description: 'Sang Pemimpi adalah novel kedua dari tetralogi Laskar Pelangi karya Penulis A.',
      },
    }),
    prisma.book.upsert({
      where: { id: '3' },
      update: {},
      create: {
        id: '3',
        title: 'Edensor',
        slug: 'edensor',
        author: 'Penulis A',
        publisher: 'Penerbit X',
        isbn: '978-602-291-066-1',
        pages: 400,
        language: 'Bahasa Indonesia',
        publishDate: new Date('2007-01-01'),
        price: 79000,
        originalPrice: 79000,
        discount: 0,
        rating: 4.5,
        reviewCount: 756,
        description: 'Edensor adalah novel ketiga dari tetralogi Laskar Pelangi karya Penulis A.',
      },
    }),
    prisma.book.upsert({
      where: { id: '4' },
      update: {},
      create: {
        id: '4',
        title: 'Maryamah Karpov',
        slug: 'maryamah-karpov',
        author: 'Penulis A',
        publisher: 'Penerbit X',
        isbn: '978-602-291-067-8',
        pages: 450,
        language: 'Bahasa Indonesia',
        publishDate: new Date('2008-01-01'),
        price: 85000,
        originalPrice: 85000,
        discount: 0,
        rating: 4.7,
        reviewCount: 623,
        description: 'Maryamah Karpov adalah novel keempat dan terakhir dari tetralogi Laskar Pelangi karya Penulis A.',
      },
    }),
    prisma.book.upsert({
      where: { id: '5' },
      update: {},
      create: {
        id: '5',
        title: '7 Habits of Highly Effective People',
        slug: '7-habits-of-highly-effective-people',
        author: 'Stephen Covey',
        publisher: 'Penerbit Y',
        isbn: '978-0-7432-6951-3',
        pages: 371,
        language: 'Bahasa Indonesia',
        publishDate: new Date('2004-01-01'),
        price: 95000,
        originalPrice: 95000,
        discount: 0,
        rating: 4.6,
        reviewCount: 2341,
        description: 'Buku self-help klasik yang mengajarkan 7 kebiasaan orang yang sangat efektif.',
      },
    }),
    prisma.book.upsert({
      where: { id: '6' },
      update: {},
      create: {
        id: '6',
        title: 'Clean Code',
        slug: 'clean-code',
        author: 'Robert C. Martin',
        publisher: 'Penerbit Z',
        isbn: '978-0-13-235088-4',
        pages: 464,
        language: 'Bahasa Indonesia',
        publishDate: new Date('2008-01-01'),
        price: 120000,
        originalPrice: 120000,
        discount: 0,
        rating: 4.7,
        reviewCount: 1523,
        description: 'Buku panduan menulis kode yang bersih, mudah dibaca, dan mudah dipelihara.',
      },
    }),
  ]);

  console.log('Created books:', books.map(b => b.title));

  // Create inventory for books
  const inventories = await Promise.all(
    books.map(book =>
      prisma.inventory.upsert({
        where: { bookId: book.id },
        update: {},
        create: {
          bookId: book.id,
          quantity: 50,
          reserved: 0,
          threshold: 5,
        },
      })
    )
  );

  console.log('Created inventories for books');

  // Create book-category relationships
  const bookCategories = await Promise.all([
    prisma.bookCategory.upsert({
      where: { id: '1' },
      update: {},
      create: {
        bookId: '1',
        categoryId: categories[0].id, // Fiksi
      },
    }),
    prisma.bookCategory.upsert({
      where: { id: '2' },
      update: {},
      create: {
        bookId: '2',
        categoryId: categories[0].id, // Fiksi
      },
    }),
    prisma.bookCategory.upsert({
      where: { id: '3' },
      update: {},
      create: {
        bookId: '3',
        categoryId: categories[0].id, // Fiksi
      },
    }),
    prisma.bookCategory.upsert({
      where: { id: '4' },
      update: {},
      create: {
        bookId: '4',
        categoryId: categories[0].id, // Fiksi
      },
    }),
    prisma.bookCategory.upsert({
      where: { id: '5' },
      update: {},
      create: {
        bookId: '5',
        categoryId: categories[2].id, // Self-Help
      },
    }),
    prisma.bookCategory.upsert({
      where: { id: '6' },
      update: {},
      create: {
        bookId: '6',
        categoryId: categories[3].id, // Teknologi
      },
    }),
  ]);

  console.log('Created book-category relationships');

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });