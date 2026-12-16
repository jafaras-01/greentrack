<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Roles
        Schema::create('roles', function (Blueprint $table) {
            $table->id();
            $table->string('name', 50)->unique(); // USER, COLLECTOR, WASTE_BANK, ADMIN
            $table->string('description')->nullable();
            $table->timestamps();
        });

        // 2. Users + Auth Support Tables
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('email', 255)->unique();
            $table->string('password', 255);
            $table->foreignId('role_id')->constrained('roles');
            $table->boolean('is_active')->default(true);
            $table->timestamp('email_verified_at')->nullable();
            $table->rememberToken();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });

        // 3. User Profiles
        Schema::create('user_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->string('phone', 30)->nullable();
            $table->text('avatar')->nullable();
            $table->text('address')->nullable();
            $table->string('city', 100)->default('Surabaya');
            $table->string('district', 100)->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->timestamps();
        });

        // 4. Waste Categories
        Schema::create('waste_categories', function (Blueprint $table) {
            $table->id();
            $table->string('code', 50)->unique();
            $table->string('name', 100);
            $table->text('description')->nullable();
            $table->text('disposal_guide')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 5. Waste Classifications (AI)
        Schema::create('waste_classifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->text('image_path');
            $table->foreignId('predicted_category_id')->nullable()->constrained('waste_categories');
            $table->foreignId('corrected_category_id')->nullable()->constrained('waste_categories');
            $table->decimal('confidence_score', 5, 4)->nullable();
            $table->string('model_version', 100)->nullable();
            $table->string('classification_status', 30)->default('COMPLETED');
            $table->timestamp('created_at')->useCurrent();
        });

        // 6. Waste Reports
        Schema::create('waste_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('waste_categories');
            $table->decimal('estimated_weight', 10, 2);
            $table->text('image_path')->nullable();
            $table->text('description')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->string('verification_status', 30)->default('PENDING')->index();
            $table->foreignId('verified_by')->nullable()->constrained('users');
            $table->timestamps();
            $table->softDeletes();
        });

        // 7. Facilities (100% MySQL JSON compatible)
        Schema::create('facilities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('owner_user_id')->nullable()->constrained('users');
            $table->string('name', 200);
            $table->string('type', 50)->index();
            $table->text('address');
            $table->decimal('latitude', 10, 7);
            $table->decimal('longitude', 10, 7);
            $table->string('phone', 30)->nullable();
            $table->json('operating_hours')->nullable();
            $table->string('operational_status', 30)->default('ACTIVE');
            $table->string('verification_status', 30)->default('VERIFIED')->index();
            $table->text('description')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('facility_waste_categories', function (Blueprint $table) {
            $table->foreignId('facility_id')->constrained('facilities')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('waste_categories')->cascadeOnDelete();
            $table->text('acceptance_notes')->nullable();
            $table->primary(['facility_id', 'category_id']);
        });

        // 8. Pickup Requests, Assignments & Status Histories
        Schema::create('pickup_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('waste_categories');
            $table->decimal('estimated_weight', 10, 2);
            $table->decimal('actual_weight', 10, 2)->nullable();
            $table->text('pickup_address');
            $table->decimal('latitude', 10, 7);
            $table->decimal('longitude', 10, 7);
            $table->timestamp('scheduled_at');
            $table->string('status', 30)->default('PENDING')->index();
            $table->text('notes')->nullable();
            $table->text('evidence_path')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('pickup_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pickup_request_id')->constrained('pickup_requests')->cascadeOnDelete();
            $table->foreignId('collector_id')->constrained('users');
            $table->foreignId('assigned_by')->constrained('users');
            $table->timestamp('assigned_at')->useCurrent();
            $table->timestamp('accepted_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->string('assignment_status', 30)->default('ASSIGNED');
            $table->timestamps();
        });

        Schema::create('pickup_status_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pickup_request_id')->constrained('pickup_requests')->cascadeOnDelete();
            $table->foreignId('changed_by')->constrained('users');
            $table->string('old_status', 30)->nullable();
            $table->string('new_status', 30);
            $table->text('notes')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        // 9. Waste Deposits & Items
        Schema::create('waste_deposits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users');
            $table->foreignId('facility_id')->constrained('facilities');
            $table->string('transaction_code', 50)->unique();
            $table->decimal('total_weight', 10, 2);
            $table->decimal('transaction_value', 12, 2)->nullable();
            $table->string('status', 30)->default('PENDING');
            $table->foreignId('received_by')->nullable()->constrained('users');
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();
        });

        Schema::create('waste_deposit_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('deposit_id')->constrained('waste_deposits')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('waste_categories');
            $table->decimal('weight', 10, 2);
            $table->decimal('unit_price', 12, 2)->nullable();
            $table->decimal('subtotal', 12, 2)->nullable();
        });

        // 10. Green Points Ledger & Achievements
        Schema::create('point_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('transaction_type', 30);
            $table->string('reference_type', 50);
            $table->unsignedBigInteger('reference_id');
            $table->integer('points');
            $table->text('description')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->unique(['user_id', 'transaction_type', 'reference_type', 'reference_id'], 'point_tx_idempotency_unique');
        });

        Schema::create('achievements', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->text('description')->nullable();
            $table->text('icon_path')->nullable();
            $table->string('requirement_type', 50);
            $table->integer('requirement_value');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('user_achievements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('achievement_id')->constrained('achievements')->cascadeOnDelete();
            $table->timestamp('unlocked_at')->useCurrent();

            $table->unique(['user_id', 'achievement_id']);
        });

        // 11. Notifications & Audit Logs (MySQL compatible)
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('title', 200);
            $table->text('message');
            $table->string('type', 50);
            $table->unsignedBigInteger('reference_id')->nullable();
            $table->timestamp('read_at')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users');
            $table->string('action', 100);
            $table->string('entity_type', 100);
            $table->unsignedBigInteger('entity_id')->nullable();
            $table->json('old_values')->nullable();
            $table->json('new_values')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('user_achievements');
        Schema::dropIfExists('achievements');
        Schema::dropIfExists('point_transactions');
        Schema::dropIfExists('waste_deposit_items');
        Schema::dropIfExists('waste_deposits');
        Schema::dropIfExists('pickup_status_histories');
        Schema::dropIfExists('pickup_assignments');
        Schema::dropIfExists('pickup_requests');
        Schema::dropIfExists('facility_waste_categories');
        Schema::dropIfExists('facilities');
        Schema::dropIfExists('waste_reports');
        Schema::dropIfExists('waste_classifications');
        Schema::dropIfExists('waste_categories');
        Schema::dropIfExists('user_profiles');
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');
        Schema::dropIfExists('roles');
    }
};
