<?php

use App\Http\Resources\TagResource;
use App\Models\Tag;
use App\Support\ApiResponse;

it('wraps data in the success structure', function () {
    $response = ApiResponse::success(new TagResource(new Tag(['name' => 'Bug'])), 'Tag retrieved successfully.');

    expect($response->getStatusCode())->toBe(200)
        ->and($response->getData(true))->toBe([
            'success' => true,
            'message' => 'Tag retrieved successfully.',
            'data' => ['id' => null, 'name' => 'Bug'],
        ]);
});

it('returns 201 for a created record', function () {
    expect(ApiResponse::created()->getStatusCode())->toBe(201);
});

it('returns the error structure with the given status', function () {
    $response = ApiResponse::error('Project not found.', 404);

    expect($response->getStatusCode())->toBe(404)
        ->and($response->getData(true))->toBe([
            'success' => false,
            'message' => 'Project not found.',
            'errors' => null,
        ]);
});

it('returns 422 with messages keyed by field for validation errors', function () {
    $response = ApiResponse::validationError(['name' => ['The name field is required.']]);

    expect($response->getStatusCode())->toBe(422)
        ->and($response->getData(true))
        ->success->toBeFalse()
        ->errors->toBe(['name' => ['The name field is required.']]);
});
