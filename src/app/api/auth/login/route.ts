import { NextRequest, NextResponse } from 'next/server';
import { loginUser } from '../../../../services/authService';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const user = await loginUser(email, password);
    
    return NextResponse.json(
      { message: 'Login successful', user },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 401 }
    );
  }
}
