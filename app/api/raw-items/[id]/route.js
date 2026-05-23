import dbConnect from '@/lib/mongodb';
import RawItem from '@/lib/models/RawItem';
import MenuItem from '@/lib/models/MenuItem';
import { NextResponse } from 'next/server';

export async function PATCH(req, { params }) {
  await dbConnect();
  try {
    const { id } = await params;
    const body = await req.json();

    // Prevent direct stock manipulation here if movements should be used, 
    // but allow simple updates (e.g. metadata, or direct correction if needed)
    const updated = await RawItem.findByIdAndUpdate(id, body, { new: true });
    
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Raw item not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  await dbConnect();
  try {
    const { id } = await params;

    // Safety check: is this raw item part of any menu item's recipe?
    const usingMenu = await MenuItem.findOne({ 'ingredients.rawItemId': id });
    if (usingMenu) {
      return NextResponse.json({ 
        success: false, 
        error: `Cannot delete: this item is used in the recipe for "${usingMenu.name}"` 
      }, { status: 400 });
    }

    const deleted = await RawItem.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Raw item not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: deleted });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
