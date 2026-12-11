import { test, expect } from '@playwright/test';


// 1. Sign in and create a first booking by filtering for Conference events in Hyderabad with search text World, 
// selecting quantity 1, and completing checkout with deterministic customer details.

test('Sign in and create a first booking ', async ({ page }) => {
  const emaiId = 'student@example.com';
  const usertName = 'qaStudent';
  const phoneNo = '9999999999';
  const firstEvent = 'World Tech Summit';
  const secondEvent = 'Dilli Diwali Mela';

  // Sign in 
  await page.goto('/login');
  await page.locator('#email').fill(emaiId);
  await page.locator('#password').fill('secret123');
  await page.locator('#login-btn').click();

  // create a first booking by filtering for Conference events in Hyderabad with search text World, 
  // selecting quantity 1, and completing checkout with deterministic customer details.

  // Click on Browse Events → button
  const BrowseEvents = page.getByRole('link', { name: 'Browse Events →' });
  await BrowseEvents.click();

  // Search with text World 
  const eventSearch = await page.getByPlaceholder('Search events, venues…');
  await eventSearch.fill('World');
  const searchedEvent_1 = page.getByTestId('event-card')
    .filter({ hasText: firstEvent });
await expect(searchedEvent_1).toBeVisible();
  await page.getByTestId('event-card')
    .filter({ hasText: firstEvent })
    .getByTestId('book-now-btn').click();

  // select quantity and checkout
  const customerName = page.locator('#customerName');
  const customerEmail = page.locator('#customer-email');
  const phone = page.locator('#phone');
  const confirmBooking = page.locator('#confirm-booking');
  await customerName.fill(usertName);
  await customerEmail.fill(emaiId);
  await phone.fill(phoneNo);
  await confirmBooking.click();

  // 2. Capture the returned event title, booking reference, ticket count, total text, 
  // and customer email from that first booking.
  // Capture event title 
  const eventTitle_1 = await page.locator('h1').innerText();
  console.log(eventTitle_1);

  // Capture booking reference
  const bookingRef_1 = await page.locator('.booking-ref').innerText();
  console.log(bookingRef_1);

  // Capture ticket count
  const ticketCount_1 = parseInt(await page.getByText('Tickets', { exact: true })
    .locator('xpath=following-sibling::span').innerText());
  console.log(ticketCount_1);

  // Capture total text
  const totalAmount_1 = await page.getByText('Total', { exact: true })
    .locator('xpath=following-sibling::span').innerText();
  console.log(totalAmount_1);

  // Capture customer email
  const customerEmailText = await page.getByText('Customer')
    .locator('xpath=following-sibling::span').innerText();
  console.log(customerEmailText);

  // 3. Confirm the first event title is World Tech Summit, the booking reference is non-empty, and the ticket count is 1.
  // Confirm the first event title is World Tech Summit
  expect(eventTitle_1).toBe(firstEvent);

  //the booking reference is non-empty
  expect(bookingRef_1).not.toBe({});

  //the ticket count is 1.
  expect(ticketCount_1).toBe(1);

  // 4. Return to the Events catalog and create a second booking by filtering for Festival events in Delhi with search 
  // 5. Capture the second booking payload and confirm its reference and event title differ from the first booking, 
  // with ticket count 2.
  // text Dilli and quantity 2.

  // Return to the Events catalog
  await page.locator('#nav-events').click();

  //. create a second booking by filtering for Festival events in Delhi with search text Dilli 
  await eventSearch.fill('Dilli');
    const searchedEvent_2 = page.getByTestId('event-card')
    .filter({ hasText: secondEvent });
await expect(searchedEvent_1).toBeVisible();
  await page.getByTestId('event-card').filter({ hasText: secondEvent })
    .getByTestId('book-now-btn').click();
  await page.getByRole('button', { name: '+' }).click();

  await customerName.fill(usertName);
  await customerEmail.fill(emaiId);
  await phone.fill(phoneNo);

  // Capture the second booking payload
  page.on('request', async request => {
    if (request.url().includes('/api/bookings')) {
      const requestPayload = await request.postDataJSON();
      console.log(requestPayload);
    }
  });

  // Wait for the booking API response
  const responsePromise = page.waitForResponse(response =>
    response.url().includes('/api/bookings')
  );

  // Click confirm booking
  await confirmBooking.click();

  // Capture response status and response body
  const response = await responsePromise;
  console.log('Response Status:', response.status());
  expect(response.status()).toBe(201);
  const responseData = await response.json();
  console.log('Response Body:', responseData);

  // confirm its reference and event title differ from the first booking, with ticket count 2.
  const bookingRef_2 = responseData.data.bookingRef;
  const eventTitle_2 = responseData.data.event.title;
  const ticketCount_2 = responseData.data.quantity;
  const totalAmount_2 = responseData.data.totalPrice;
  const bookingId_2 = responseData.data.id;
  expect(bookingRef_2).not.toBe(bookingRef_1);
  expect(eventTitle_1).not.toBe(eventTitle_2);
  expect(ticketCount_2).toBe(2);

  // 6. Open My Bookings and locate both cards by booking reference text only. Do not assume card order.
  // 7. Confirm each matched card is visible and shows confirmed status.
  // Open My Bookings 
  const myBookings = page.locator('#nav-bookings');
  await myBookings.click();

  // locate both cards by booking reference text 
  const bookingCards = page.getByTestId('booking-card');
  const eventCard_1 = bookingCards.filter({ hasText: bookingRef_1 });
  const eventCard_2 = bookingCards.filter({ hasText: bookingRef_2 });

  console.log('Card 1:', await eventCard_1.innerText());
  console.log('Card 2:', await eventCard_2.innerText());

  await expect(eventCard_1).toContainText(/confirmed/i);
  await expect(eventCard_2).toContainText(/confirmed/i);

  // //Confirm each matched card is visible and shows confirmed status.
  // await expect(eventCard_1).toBeVisible();
  // await expect(eventCard_1.getByText('confirmed')).toBeVisible();
  // await expect(eventCard_2).toBeVisible();
  // await expect(eventCard_1.getByText('confirmed')).toBeVisible();
  // 8. On each card, confirm event title, ticket count text, and total text match the 
  // stored booking payload for that reference.
  // confirm event title 
  expect(await eventCard_1.locator('h3').innerText()).toBe(eventTitle_1);
  expect(await eventCard_2.locator('h3').innerText()).toBe(eventTitle_2);

  // Confirm ticket count
  await expect(eventCard_1).toContainText(`${ticketCount_1} ticket`);
  await expect(eventCard_2).toContainText(`${ticketCount_2} tickets`);

  // Confirm total amount
  await expect(eventCard_1.getByText('total', { exact: true })
    .locator('xpath=preceding-sibling::p')).toHaveText(totalAmount_1);
  await expect(eventCard_2.getByText('total', { exact: true })
    .locator('xpath=preceding-sibling::p')).toHaveText(`$${totalAmount_2}`);

  // 9. Open the first booking’s detail page from its matched card and confirm breadcrumb or header reference, 
  // main event title, customer email, payment summary tickets/total, and a numeric booking id.

  // Open the first booking’s detail page from its matched card
  await eventCard_1.getByRole('button', { name: 'View Details' }).click();

  // confirm breadcrumb or header reference, 
  await expect(page.getByText(`My Bookings/${bookingRef_1}`)).toBeVisible();

  // confirm main event title
  await expect(page.locator('//h1')).toHaveText(eventTitle_1);

  // confirm  customer email
  await expect(page.getByText('Email')
    .locator('xpath=following-sibling::span')).toHaveText(emaiId);

  // confirm payment summary tickets/total
  const paymentSummary_1 = page.locator('div.bg-white.rounded-2xl')
    .filter({ hasText: 'Payment Summary' });

  await expect(paymentSummary_1).toContainText('Ticket');
  await expect(paymentSummary_1).toContainText(String(ticketCount_1));
  await expect(paymentSummary_1).toContainText('Total Paid');
  await expect(paymentSummary_1).toContainText(totalAmount_1);
  // confirm a numeric booking id.
  const bookingInfo = page.locator('div.bg-white.rounded-2xl')
    .filter({ hasText: 'Booking Information' });
  const bookingId = bookingInfo.getByText(/^#\d+$/);

  await expect(bookingId).toBeVisible();
  await expect(bookingId).toHaveText(/^#\d+$/);
  // 10. Return to My Bookings, re-find the second booking by reference, open its detail page, 
  // and confirm title, tickets (2), total, and that 
  // the first booking’s reference does not appear by mistake.

  // Return to My Bookings
  await myBookings.click();

  // re-find the second booking by reference,  open its detail page
  await eventCard_2.getByRole('button', { name: 'View Details' }).click()
  //confirm title, tickets (2), total,
  await expect(page.locator('//h1')).toHaveText(eventTitle_2);
  const paymentSummary_2 = page.locator('div.bg-white.rounded-2xl')
    .filter({ hasText: 'Payment Summary' });
  await expect(paymentSummary_2).toContainText('Tickets');
  await expect(paymentSummary_2).toContainText(String(ticketCount_2));
  await expect(paymentSummary_2).toContainText('Total Paid');
  await expect(paymentSummary_2).toContainText(`$${totalAmount_2}`);
  // the first booking’s reference does not appear by mistake.
  await expect(page.getByText(bookingRef_1)).not.toBeVisible();

  // close page
  await page.close();
});

