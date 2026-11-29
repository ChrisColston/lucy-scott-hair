import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { entries } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

// PATCH - Update entry (partial update)
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const params = await context.params;
    const entryId = parseInt(params.id);
    
    if (isNaN(entryId)) {
      return NextResponse.json(
        { error: 'Invalid entry ID' },
        { status: 400 }
      );
    }
    
    const updatedEntry = await db
      .update(entries)
      .set({
        type: body.type,
        service: body.service || null,
        description: body.description || null,
        amount: body.amount.toString(),
        quantity: body.quantity || 1,
        date: body.date,
      })
      .where(eq(entries.id, entryId))
      .returning();

    if (updatedEntry.length === 0) {
      return NextResponse.json(
        { error: 'Entry not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedEntry[0]);
  } catch (error) {
    console.error('Error updating entry:', error);
    return NextResponse.json(
      { 
        error: 'Failed to update entry',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// PUT - Update entry (full update)
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const params = await context.params;
    const entryId = parseInt(params.id);
    
    if (isNaN(entryId)) {
      return NextResponse.json(
        { error: 'Invalid entry ID' },
        { status: 400 }
      );
    }
    
    const updatedEntry = await db
      .update(entries)
      .set({
        type: body.type,
        service: body.service || null,
        description: body.description || null,
        amount: body.amount.toString(),
        quantity: body.quantity || 1,
        date: body.date,
      })
      .where(eq(entries.id, entryId))
      .returning();

    if (updatedEntry.length === 0) {
      return NextResponse.json(
        { error: 'Entry not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedEntry[0]);
  } catch (error) {
    console.error('Error updating entry:', error);
    return NextResponse.json(
      { 
        error: 'Failed to update entry',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// DELETE - Delete entry
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const entryId = parseInt(params.id);
    
    if (isNaN(entryId)) {
      return NextResponse.json(
        { error: 'Invalid entry ID' },
        { status: 400 }
      );
    }
    
    const deletedEntry = await db
      .delete(entries)
      .where(eq(entries.id, entryId))
      .returning();

    if (deletedEntry.length === 0) {
      return NextResponse.json(
        { error: 'Entry not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Entry deleted successfully' });
  } catch (error) {
    console.error('Error deleting entry:', error);
    return NextResponse.json(
      { 
        error: 'Failed to delete entry',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}