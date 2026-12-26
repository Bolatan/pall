import {
  User,
  Chief,
  Post,
  HeritageItem,
  Levy,
  Payment,
  Project,
  ProjectUpdate,
  Product,
  Order,
  Tour,
  Booking,
  Business,
  AuditLog,
} from '../lib/models';

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function verifyModelIndexes(modelName: string, model: any, requiredIndexedFields: string[]) {
  const indexes = model.schema.indexes();
  console.log(`Checking indexes for ${modelName}... (${indexes.length} indexes configured)`);

  const indexedPaths = new Set<string>();
  for (const [indexSpec] of indexes) {
    for (const key of Object.keys(indexSpec)) {
      indexedPaths.add(key);
    }
  }

  for (const field of requiredIndexedFields) {
    const isSingleFieldDirectIndex = indexedPaths.has(field);
    const isSchemaPathIndexed = Boolean(model.schema.paths[field]?.options?.index || model.schema.paths[field]?.options?.unique);

    assert(
      isSingleFieldDirectIndex || isSchemaPathIndexed,
      `Model ${modelName} must have an index on field '${field}'`
    );
    console.log(`  ✓ Field '${field}' is indexed in ${modelName}`);
  }
}

async function runMongoDBModelsTestSuite() {
  console.log('=== RUNNING MONGODB SCHEMAS & INDEXES VERIFICATION SUITE ===\n');

  // List of all 14 required models
  const models = [
    { name: 'User', model: User, requiredIndexes: ['email', 'phone'] },
    { name: 'Chief', model: Chief, requiredIndexes: ['slug'] },
    { name: 'Post', model: Post, requiredIndexes: ['slug'] },
    { name: 'HeritageItem', model: HeritageItem, requiredIndexes: ['slug'] },
    { name: 'Levy', model: Levy, requiredIndexes: ['slug'] },
    { name: 'Payment', model: Payment, requiredIndexes: ['paymentRef', 'payerEmail'] },
    { name: 'Project', model: Project, requiredIndexes: ['slug'] },
    { name: 'ProjectUpdate', model: ProjectUpdate, requiredIndexes: ['projectId'] },
    { name: 'Product', model: Product, requiredIndexes: ['slug'] },
    { name: 'Order', model: Order, requiredIndexes: ['paymentRef', 'buyerEmail', 'buyerPhone'] },
    { name: 'Tour', model: Tour, requiredIndexes: ['slug'] },
    { name: 'Booking', model: Booking, requiredIndexes: ['customerEmail', 'customerPhone'] },
    { name: 'Business', model: Business, requiredIndexes: ['slug', 'email', 'phone'] },
    { name: 'AuditLog', model: AuditLog, requiredIndexes: ['actorEmail'] },
  ];

  console.log(`1. Verifying presence and schema configuration of ${models.length} data entities...`);
  assert(models.length === 14, 'Must have exactly 14 models verified');

  for (const { name, model } of models) {
    assert(Boolean(model), `Model ${name} should be defined`);
    assert(Boolean(model.schema), `Model ${name} should have a valid Mongoose schema`);
    console.log(`  ✓ Model '${name}' compiled successfully.`);
  }

  console.log('\n2. Verifying required indexes (email, phone, slug, paymentRef)...');
  for (const { name, model, requiredIndexes } of models) {
    verifyModelIndexes(name, model, requiredIndexes);
  }

  console.log('\n3. Validating sample document creation and schema paths...');

  // Test User schema instantiation
  const user = new User({
    email: 'test@ile-ife.example',
    phone: '+2348000001111',
    name: 'Test User',
    passwordHash: 'hash',
    passwordSalt: 'salt',
    role: 'MEMBER',
  });
  assert(user.email === 'test@ile-ife.example', 'User email field mismatch');
  assert(user.phone === '+2348000001111', 'User phone field mismatch');

  // Test Chief schema instantiation with slug
  const chief = new Chief({
    slug: 'demo-ife-chief',
    name: { en: 'Chief Tajudeen Odofin', yo: 'Ìjòyè Tajudeen Odofin' },
    title: { en: 'Traditional chief title', yo: 'Ìjòyè Ilé-Ifẹ̀' },
    quarter: { en: 'Iremo Quarter', yo: 'Àdúgbò Iremo' },
    order: 1,
    image: 'https://example.com/chief.jpg',
    bio: { en: 'Bio en', yo: 'Bio yo' },
    responsibilities: { en: 'Resp en', yo: 'Resp yo' },
  });
  assert(chief.slug === 'demo-ife-chief', 'Chief slug field mismatch');

  // Test Post schema instantiation
  const post = new Post({
    slug: '2026-odun-oga-festival-dates',
    postType: 'news',
    category: 'announcement',
    title: { en: 'Title', yo: 'Title' },
    excerpt: { en: 'Excerpt', yo: 'Excerpt' },
    body: { en: 'Body', yo: 'Body' },
    author: 'Palace Media',
    date: new Date(),
    image: 'https://example.com/post.jpg',
  });
  assert(post.slug === '2026-odun-oga-festival-dates', 'Post slug field mismatch');

  // Test Payment schema instantiation with paymentRef
  const payment = new Payment({
    paymentRef: 'PAYSTACK-REF-10023',
    payerName: 'Oluwaseun Adebayo',
    payerEmail: 'member@ile-ife.example',
    amount: 50000,
    currency: 'NGN',
    campaignTitle: '2026 Annual Levy',
    status: 'SUCCESSFUL',
    method: 'PAYSTACK',
    receiptRef: 'RCP-10023',
  });
  assert(payment.paymentRef === 'PAYSTACK-REF-10023', 'Payment paymentRef field mismatch');

  // Test Order schema instantiation with paymentRef
  const order = new Order({
    buyerName: 'Buyer Name',
    buyerEmail: 'buyer@ile-ife.example',
    buyerPhone: '+2348011112222',
    items: [],
    subtotal: 10000,
    communityLevyAmount: 500,
    totalAmount: 10500,
    status: 'PROCESSING',
    paymentRef: 'ORD-REF-888',
  });
  assert(order.paymentRef === 'ORD-REF-888', 'Order paymentRef field mismatch');

  console.log('\n=== ALL MONGODB ENTITIES AND REQUIRED INDEXES VERIFIED SUCCESSFULLY! ===\n');
}

runMongoDBModelsTestSuite().catch((err) => {
  console.error('TEST SUITE FAILED:', err);
  process.exit(1);
});
